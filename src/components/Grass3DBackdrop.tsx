import { useEffect, useRef } from 'react';

interface GrassBlade {
  xRatio: number; // 0..1 across width
  height: number; // px relative to canvas height factor
  width: number; // base width in px
  bendBias: number; // natural resting lean
  stiffness: number; // resistance to gusts
  phase: number; // individual micro-flutter offset
  layer: 0 | 1 | 2; // 0 = back, 1 = mid, 2 = front sunlit
  hueShift: number; // subtle olive vs emerald vs sunlit variation
  tipCurl: number; // upper curvature variance
  hasDew: boolean;
}

interface PollenMote {
  xRatio: number;
  yRatio: number;
  speed: number;
  size: number;
  alpha: number;
  phase: number;
}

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
    // Layer distribution: more dense mid/back blades, crisp foreground blades
    const layer: 0 | 1 | 2 = r < 0.36 ? 0 : r < 0.72 ? 1 : 2;
    const baseH =
      layer === 0
        ? 0.42 + rand() * 0.28
        : layer === 1
          ? 0.50 + rand() * 0.34
          : 0.36 + rand() * 0.52;

    blades.push({
      xRatio: rand(),
      height: baseH,
      width:
        layer === 0
          ? 2.6 + rand() * 2.2
          : layer === 1
            ? 3.2 + rand() * 2.8
            : 3.8 + rand() * 3.8,
      bendBias: (rand() - 0.46) * 0.38,
      stiffness: 0.55 + rand() * 0.85,
      phase: rand() * Math.PI * 2,
      layer,
      hueShift: (rand() - 0.5) * 18,
      tipCurl: (rand() - 0.35) * 0.55,
      hasDew: layer === 2 && rand() > 0.88,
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let blades: GrassBlade[] = [];
    const motes = createMotes(26);

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      vx: 0,
      lastX: -9999,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Adaptive blade density: crisp lush coverage on both mobile and wide desktop
      const density = width < 640 ? 220 : width < 1024 ? 340 : 480;
      blades = createBlades(density);
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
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
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    const drawGrassLayer = (layer: 0 | 1 | 2, t: number) => {
      // Soft ambient soil/shadow base contour per depth layer
      const baseRise = layer === 0 ? 0.24 : layer === 1 ? 0.16 : 0.08;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 28) {
        const hill =
          Math.sin(x * 0.0045 + layer * 1.6) * (height * 0.055) +
          Math.cos(x * 0.011 + layer * 2.2) * (height * 0.025);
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

      // Draw individual tapered curved grass blades for this depth layer
      for (let i = 0; i < blades.length; i++) {
        const b = blades[i];
        if (b.layer !== layer) continue;

        const baseX = b.xRatio * width;
        const hillOffset =
          Math.sin(baseX * 0.0045 + layer * 1.6) * (height * 0.055) +
          Math.cos(baseX * 0.011 + layer * 2.2) * (height * 0.025);
        const baseY = height * (1 - baseRise * 0.42) + hillOffset * 0.45 + 6;
        const bladeH = b.height * height;

        // Traveling wind gust wave across the meadow (left -> right breeze)
        const waveMain = Math.sin(t * 1.45 - baseX * 0.0055) * 0.55;
        const waveGust = Math.sin(t * 0.72 - baseX * 0.0022 + 1.1) * 0.45;
        const microFlutter = Math.sin(t * 3.1 + b.phase) * 0.11;
        let wind = (b.bendBias + (waveMain + waveGust + microFlutter) * 0.58) / b.stiffness;

        // Gentle interactive parting when cursor/finger brushes past grass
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

        const tipX = baseX + wind * bladeH * 0.68;
        const tipY = baseY - bladeH * (1 - Math.min(0.32, Math.abs(wind) * 0.18));

        const ctrlX = baseX + wind * bladeH * (0.28 + b.tipCurl * 0.25);
        const ctrlY = baseY - bladeH * 0.58;

        const halfW = b.width * 0.5;
        const midW = halfW * 0.52;
        const midX = (baseX + ctrlX) * 0.5;
        const midY = (baseY + ctrlY) * 0.5;

        const [cRoot, cMid, cTip] = bladeColors(layer, b.hueShift);
        const grad = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
        grad.addColorStop(0, cRoot);
        grad.addColorStop(0.55, cMid);
        grad.addColorStop(1, cTip);

        ctx.beginPath();
        ctx.moveTo(baseX - halfW, baseY);
        ctx.quadraticCurveTo(midX - midW, midY, tipX, tipY);
        ctx.quadraticCurveTo(midX + midW, midY, baseX + halfW, baseY);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp sunlit center highlight vein on foreground blades
        if (layer === 2 && b.width > 5.0) {
          ctx.beginPath();
          ctx.moveTo(baseX, baseY);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
          ctx.strokeStyle = 'rgba(220, 255, 165, 0.24)';
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }

        // Occasional delicate morning dew sparkle
        if (b.hasDew) {
          const dewX = (ctrlX + tipX) * 0.52;
          const dewY = (ctrlY + tipY) * 0.52;
          ctx.beginPath();
          ctx.arc(dewX, dewY, 1.35, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 232, 0.72)';
          ctx.fill();
        }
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

    const renderFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      pointer.vx *= 0.88;

      ctx.clearRect(0, 0, width, height);

      drawGrassLayer(0, t);
      drawGrassLayer(1, t + 0.35);
      drawMotes(t);
      drawGrassLayer(2, t + 0.75);

      // Smooth sunlit bottom seam melting directly into the page canvas
      const seam = ctx.createLinearGradient(0, height - 22, 0, height);
      seam.addColorStop(0, 'rgba(244, 250, 241, 0)');
      seam.addColorStop(0.68, 'rgba(244, 250, 241, 0.55)');
      seam.addColorStop(1, '#f4faf1');
      ctx.fillStyle = seam;
      ctx.fillRect(0, height - 22, width, 22);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-40 lg:h-48 overflow-hidden select-none z-20"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
