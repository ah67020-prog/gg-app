import { useEffect, useRef, useState } from 'react';

interface GrassBlade {
  xRatio: number; // 0..1 across width
  height: number; // 0..1 relative to canvas height
  width: number; // base width in px
  bendBias: number; // natural resting lean
  stiffness: number; // resistance to gusts
  phase: number; // individual micro-flutter offset
  layer: 0 | 1 | 2; // 0 = back, 1 = mid, 2 = front sunlit
  hueShift: number; // olive vs emerald vs sunlit variation
  tipCurl: number; // upper curvature variance
  hasDew: boolean;
  // Cutting & 5-second auto-regrow state
  cutRatio: number; // 1 = full height, ~0.28 = freshly cut stubble
  cutAtMs: number; // 0 = uncut; timestamp when cut
}

interface FallingClipping {
  x: number; // viewport clientX
  y: number; // viewport clientY
  vx: number;
  vy: number;
  length: number;
  width: number;
  angle: number;
  spin: number;
  bend: number;
  colorBase: string;
  colorTip: string;
  landY: number; // viewport Y where it settles briefly on the card below
  settledAtMs: number; // 0 while falling, timestamp when landed
  alpha: number;
}

interface SlashSpark {
  x: number;
  y: number;
  bornMs: number;
  dir: number;
}

interface PollenMote {
  xRatio: number;
  yRatio: number;
  speed: number;
  size: number;
  alpha: number;
  phase: number;
}

const REGROW_DELAY_MS = 5000;
const REGROW_DURATION_MS = 950;

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createBlades(count: number): GrassBlade[] {
  const rand = seededRandom(42719);
  const blades: GrassBlade[] = [];

  for (let i = 0; i < count; i++) {
    const r = i / count;
    const layer: 0 | 1 | 2 = r < 0.34 ? 0 : r < 0.70 ? 1 : 2;
    // Taller, fuller blades for rich 3D meadow depth
    const baseH =
      layer === 0
        ? 0.56 + rand() * 0.28
        : layer === 1
          ? 0.64 + rand() * 0.30
          : 0.52 + rand() * 0.44;

    blades.push({
      xRatio: rand(),
      height: baseH,
      width:
        layer === 0
          ? 2.8 + rand() * 2.2
          : layer === 1
            ? 3.4 + rand() * 2.8
            : 4.0 + rand() * 3.8,
      bendBias: (rand() - 0.46) * 0.38,
      stiffness: 0.55 + rand() * 0.85,
      phase: rand() * Math.PI * 2,
      layer,
      hueShift: (rand() - 0.5) * 18,
      tipCurl: (rand() - 0.35) * 0.55,
      hasDew: layer === 2 && rand() > 0.88,
      cutRatio: 1,
      cutAtMs: 0,
    });
  }

  return blades;
}

function createMotes(count: number): PollenMote[] {
  const rand = seededRandom(99123);
  return Array.from({ length: count }, () => ({
    xRatio: rand(),
    yRatio: 0.08 + rand() * 0.72,
    speed: 0.008 + rand() * 0.018,
    size: 1.2 + rand() * 2.2,
    alpha: 0.18 + rand() * 0.34,
    phase: rand() * Math.PI * 2,
  }));
}

function bladeColors(layer: 0 | 1 | 2, hueShift: number): [string, string, string] {
  const h = Math.round((layer === 0 ? 116 : layer === 1 ? 106 : 96) + hueShift);
  if (layer === 0) {
    return [
      `hsl(${h}, 66%, 10%)`,
      `hsl(${h}, 64%, 22%)`,
      `hsl(${h - 6}, 62%, 34%)`,
    ];
  }
  if (layer === 1) {
    return [
      `hsl(${h}, 70%, 12%)`,
      `hsl(${h}, 68%, 29%)`,
      `hsl(${h - 10}, 70%, 44%)`,
    ];
  }
  return [
    `hsl(${h}, 72%, 14%)`,
    `hsl(${h - 4}, 72%, 34%)`,
    `hsl(${h - 14}, 82%, 56%)`,
  ];
}

export function Grass3DBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasCutOnce, setHasCutOnce] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const fallCanvas = fallCanvasRef.current;
    if (!canvas || !fallCanvas) return;
    const ctx = canvas.getContext('2d');
    const fallCtx = fallCanvas.getContext('2d');
    if (!ctx || !fallCtx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let vpWidth = window.innerWidth;
    let vpHeight = window.innerHeight;
    let dpr = 1;
    let rafId = 0;
    let blades: GrassBlade[] = [];
    const motes = createMotes(28);
    const clippings: FallingClipping[] = [];
    const slashes: SlashSpark[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      pressing: false,
      vx: 0,
      lastX: -9999,
      lastCutMs: 0,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      vpWidth = Math.max(1, window.innerWidth);
      vpHeight = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fallCanvas.width = Math.floor(vpWidth * dpr);
      fallCanvas.height = Math.floor(vpHeight * dpr);
      fallCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = width < 640 ? 250 : width < 1024 ? 380 : 520;
      blades = createBlades(density);
    };

    resize();

    const cutGrassAt = (localX: number, localY: number, nowMs: number) => {
      const rect = canvas.getBoundingClientRect();
      const radius = width < 640 ? 64 : 84;
      let cutCount = 0;

      for (let i = 0; i < blades.length; i++) {
        const b = blades[i];
        const baseX = b.xRatio * width;
        const dist = Math.abs(baseX - localX);
        if (dist > radius) continue;

        // Only cut blades that are currently taller than stubble
        if (b.cutRatio <= 0.42) continue;

        const falloff = 1 - dist / radius;
        const targetStubble = 0.24 + (1 - falloff) * 0.16 + Math.random() * 0.08;
        const cutPortion = Math.max(0.25, b.cutRatio - targetStubble);

        b.cutRatio = targetStubble;
        b.cutAtMs = nowMs;
        cutCount++;

        // Spawn realistic falling grass clippings that drop down onto the cards below
        if (clippings.length < 180 && (b.layer >= 1 || Math.random() > 0.45)) {
          const [, cMid, cTip] = bladeColors(b.layer, b.hueShift);
          const fullBladeH = b.height * height;
          const cutLength = Math.max(18, Math.min(68, fullBladeH * cutPortion));
          const spawnClientX = rect.left + baseX + (Math.random() - 0.5) * 10;
          const spawnClientY = rect.top + Math.max(12, height - fullBladeH * targetStubble - cutLength * 0.45);
          // Land onto the card zone below the hero (between hero bottom + 40px and + 280px)
          const landOffset = 65 + Math.random() * 230;
          const landY = Math.min(vpHeight - 72, rect.bottom + landOffset);

          clippings.push({
            x: spawnClientX,
            y: spawnClientY,
            vx: (Math.random() - 0.5) * 2.4 + pointer.vx * 0.12,
            vy: -1.4 - Math.random() * 2.4, // crisp upward pop from the cut before gravity pulls down
            length: cutLength,
            width: b.width * 0.85,
            angle: (Math.random() - 0.5) * 0.9,
            spin: (Math.random() - 0.5) * 0.16,
            bend: (Math.random() - 0.5) * 12,
            colorBase: cMid,
            colorTip: cTip,
            landY,
            settledAtMs: 0,
            alpha: 1,
          });
        }
      }

      if (cutCount > 0) {
        setHasCutOnce(true);
        slashes.push({
          x: localX,
          y: Math.max(24, Math.min(height - 20, localY)),
          bornMs: nowMs,
          dir: pointer.vx >= 0 ? 1 : -1,
        });
      }
    };

    const onCanvasPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointer.x = px;
      pointer.y = py;
      pointer.lastX = px;
      pointer.active = true;
      pointer.pressing = true;
      const now = performance.now();
      pointer.lastCutMs = now;
      cutGrassAt(px, py, now);
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (pointer.lastX > -9000) {
        pointer.vx = Math.max(-28, Math.min(28, (px - pointer.lastX) * 0.9));
      }
      pointer.lastX = px;
      pointer.x = px;
      pointer.y = py;
      pointer.active = py > -90 && py < rect.height + 60 && px >= -40 && px <= rect.width + 40;

      if (pointer.pressing && py >= -20 && py <= rect.height + 30) {
        const now = performance.now();
        if (now - pointer.lastCutMs > 45) {
          pointer.lastCutMs = now;
          cutGrassAt(px, py, now);
        }
      }
    };

    const onWindowPointerUp = () => {
      pointer.pressing = false;
    };

    const onWindowPointerLeave = () => {
      pointer.active = false;
      pointer.pressing = false;
    };

    canvas.addEventListener('pointerdown', onCanvasPointerDown);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    window.addEventListener('pointerleave', onWindowPointerLeave);

    const drawGrassLayer = (layer: 0 | 1 | 2, t: number, nowMs: number) => {
      const baseRise = layer === 0 ? 0.22 : layer === 1 ? 0.14 : 0.06;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 28) {
        const hill =
          Math.sin(x * 0.0045 + layer * 1.6) * (height * 0.045) +
          Math.cos(x * 0.011 + layer * 2.2) * (height * 0.02);
        ctx.lineTo(x, height * (1 - baseRise) + hill);
      }
      ctx.lineTo(width, height);
      ctx.closePath();

      const bedGrad = ctx.createLinearGradient(0, height * (1 - baseRise - 0.1), 0, height);
      if (layer === 0) {
        bedGrad.addColorStop(0, '#0f541a');
        bedGrad.addColorStop(1, '#072a0d');
      } else if (layer === 1) {
        bedGrad.addColorStop(0, '#13611d');
        bedGrad.addColorStop(1, '#093410');
      } else {
        bedGrad.addColorStop(0, '#0f4c17');
        bedGrad.addColorStop(1, '#0b3812');
      }
      ctx.fillStyle = bedGrad;
      ctx.fill();

      for (let i = 0; i < blades.length; i++) {
        const b = blades[i];
        if (b.layer !== layer) continue;

        // Smooth auto-regrow after 5 seconds
        let effectiveRatio = b.cutRatio;
        if (b.cutAtMs > 0) {
          const elapsed = nowMs - b.cutAtMs;
          if (elapsed >= REGROW_DELAY_MS) {
            const p = Math.min(1, (elapsed - REGROW_DELAY_MS) / REGROW_DURATION_MS);
            const eased = 1 - Math.pow(1 - p, 3);
            effectiveRatio = b.cutRatio + (1 - b.cutRatio) * eased;
            if (p >= 1) {
              b.cutRatio = 1;
              b.cutAtMs = 0;
              effectiveRatio = 1;
            }
          }
        }

        const baseX = b.xRatio * width;
        const hillOffset =
          Math.sin(baseX * 0.0045 + layer * 1.6) * (height * 0.045) +
          Math.cos(baseX * 0.011 + layer * 2.2) * (height * 0.02);
        const baseY = height * (1 - baseRise * 0.4) + hillOffset * 0.45 + 6;
        const bladeH = b.height * height * effectiveRatio;

        const waveMain = Math.sin(t * 1.45 - baseX * 0.0055) * 0.55;
        const waveGust = Math.sin(t * 0.72 - baseX * 0.0022 + 1.1) * 0.45;
        const microFlutter = Math.sin(t * 3.1 + b.phase) * 0.11;
        let wind = (b.bendBias + (waveMain + waveGust + microFlutter) * 0.58) / b.stiffness;

        if (pointer.active) {
          const dx = baseX - pointer.x;
          const dist = Math.abs(dx);
          const radius = layer === 2 ? 120 : 90;
          if (dist < radius) {
            const strength = (1 - dist / radius) * (layer === 2 ? 0.95 : 0.45);
            const pushDir = pointer.vx !== 0 ? Math.sign(pointer.vx) : dx >= 0 ? 1 : -1;
            wind += pushDir * strength * 0.85;
          }
        }

        const tipX = baseX + wind * bladeH * 0.65;
        const tipY = baseY - bladeH * (1 - Math.min(0.3, Math.abs(wind) * 0.16));
        const ctrlX = baseX + wind * bladeH * (0.28 + b.tipCurl * 0.24);
        const ctrlY = baseY - bladeH * 0.58;

        const halfW = b.width * 0.5;
        const midW = halfW * 0.55;
        const midX = (baseX + ctrlX) * 0.5;
        const midY = (baseY + ctrlY) * 0.5;

        const [cRoot, cMid, cTip] = bladeColors(layer, b.hueShift);
        const grad = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
        grad.addColorStop(0, cRoot);
        grad.addColorStop(0.55, cMid);
        grad.addColorStop(1, cTip);

        ctx.beginPath();
        ctx.moveTo(baseX - halfW, baseY);
        if (effectiveRatio < 0.75) {
          // Flat diagonal fresh-cut stubble edge
          const cutHalfW = halfW * 0.48;
          ctx.quadraticCurveTo(midX - midW, midY, tipX - cutHalfW, tipY);
          ctx.lineTo(tipX + cutHalfW, tipY + 1.5);
          ctx.quadraticCurveTo(midX + midW, midY, baseX + halfW, baseY);
        } else {
          ctx.quadraticCurveTo(midX - midW, midY, tipX, tipY);
          ctx.quadraticCurveTo(midX + midW, midY, baseX + halfW, baseY);
        }
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        if (layer === 2 && b.width > 5.0 && effectiveRatio > 0.7) {
          ctx.beginPath();
          ctx.moveTo(baseX, baseY);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
          ctx.strokeStyle = 'rgba(220, 255, 165, 0.24)';
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }

        if (b.hasDew && effectiveRatio > 0.85) {
          const dewX = (ctrlX + tipX) * 0.52;
          const dewY = (ctrlY + tipY) * 0.52;
          ctx.beginPath();
          ctx.arc(dewX, dewY, 1.35, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 232, 0.72)';
          ctx.fill();
        }
      }
    };

    const drawSlashes = (nowMs: number) => {
      for (let i = slashes.length - 1; i >= 0; i--) {
        const s = slashes[i];
        const age = nowMs - s.bornMs;
        if (age > 260) {
          slashes.splice(i, 1);
          continue;
        }
        const p = age / 260;
        const alpha = (1 - p) * 0.75;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(s.x - 36 * s.dir, s.y + 8);
        ctx.quadraticCurveTo(s.x, s.y - 10, s.x + 38 * s.dir, s.y + 4);
        ctx.strokeStyle = `rgba(255, 245, 175, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2.4 * (1 - p * 0.5);
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }
    };

    const drawMotes = (t: number) => {
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const x = ((m.xRatio + t * m.speed) % 1) * width;
        const y = (m.yRatio + Math.sin(t * 1.1 + m.phase) * 0.06) * height;
        const twinkle = m.alpha * (0.65 + 0.35 * Math.sin(t * 2.2 + m.phase));
        ctx.beginPath();
        ctx.arc(x, y, m.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 246, 178, ${twinkle.toFixed(3)})`;
        ctx.fill();
      }
    };

    const renderFallingClippings = (nowMs: number) => {
      fallCtx.clearRect(0, 0, vpWidth, vpHeight);
      if (clippings.length === 0) return;

      for (let i = clippings.length - 1; i >= 0; i--) {
        const c = clippings[i];

        if (c.settledAtMs === 0) {
          c.vy += 0.24; // gravity
          c.vx *= 0.985;
          c.x += c.vx + Math.sin(nowMs * 0.004 + i) * 0.35; // gentle breeze drift
          c.y += c.vy;
          c.angle += c.spin;

          if (c.y >= c.landY) {
            c.y = c.landY;
            c.vx = 0;
            c.vy = 0;
            c.spin = 0;
            c.settledAtMs = nowMs;
          }
        } else {
          // Rest on the card below for ~2.6s, then fade away cleanly
          const restAge = nowMs - c.settledAtMs;
          if (restAge > 1600) {
            c.alpha = Math.max(0, 1 - (restAge - 1600) / 1400);
          }
          if (c.alpha <= 0.01) {
            clippings.splice(i, 1);
            continue;
          }
        }

        fallCtx.save();
        fallCtx.globalAlpha = c.alpha;
        fallCtx.translate(c.x, c.y);
        fallCtx.rotate(c.angle);

        const g = fallCtx.createLinearGradient(0, -c.length * 0.5, 0, c.length * 0.5);
        g.addColorStop(0, c.colorBase);
        g.addColorStop(1, c.colorTip);

        fallCtx.beginPath();
        fallCtx.moveTo(-c.width * 0.5, -c.length * 0.5);
        fallCtx.quadraticCurveTo(c.bend * 0.4, 0, 0, c.length * 0.5);
        fallCtx.quadraticCurveTo(c.bend * 0.4 + c.width * 0.45, 0, c.width * 0.5, -c.length * 0.5);
        fallCtx.closePath();
        fallCtx.fillStyle = g;
        fallCtx.fill();
        fallCtx.restore();
      }
    };

    const renderFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      pointer.vx *= 0.88;

      // Continuous cutting while holding finger/mouse down on the grass
      if (pointer.pressing && timeMs - pointer.lastCutMs > 120) {
        pointer.lastCutMs = timeMs;
        cutGrassAt(pointer.x, pointer.y, timeMs);
      }

      ctx.clearRect(0, 0, width, height);

      drawGrassLayer(0, t, timeMs);
      drawGrassLayer(1, t + 0.35, timeMs);
      drawMotes(t);
      drawGrassLayer(2, t + 0.75, timeMs);
      drawSlashes(timeMs);

      const seam = ctx.createLinearGradient(0, height - 20, 0, height);
      seam.addColorStop(0, 'rgba(244, 250, 241, 0)');
      seam.addColorStop(0.68, 'rgba(244, 250, 241, 0.55)');
      seam.addColorStop(1, '#f4faf1');
      ctx.fillStyle = seam;
      ctx.fillRect(0, height - 20, width, 20);

      renderFallingClippings(timeMs);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
      window.removeEventListener('pointerleave', onWindowPointerLeave);
    };
  }, []);

  return (
    <>
      <div
        className="absolute inset-x-0 bottom-0 h-32 sm:h-40 lg:h-44 overflow-hidden select-none z-20 touch-none cursor-crosshair"
        aria-label="Interactive 3D grass — hold or click to cut"
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
        {!hasCutOnce && (
          <span className="pointer-events-none absolute bottom-3 end-3 px-2.5 py-1 rounded-full bg-[#06210c]/65 backdrop-blur-xs border border-[#77d442]/40 text-[10px] font-semibold text-[#ffe05a] shadow-sm">
            ✂ Hold / click grass to cut
          </span>
        )}
      </div>

      {/* Viewport overlay for realistic cut grass blades falling down over the cards below */}
      <canvas
        ref={fallCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full z-40"
      />
    </>
  );
}
