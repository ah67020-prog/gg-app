import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../data/catalog.ts';

interface InteractiveMilkCanProps {
  lang: Lang;
}

interface WaveColumn {
  height: number;
  target: number;
  velocity: number;
}

interface MilkDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  stretch: number;
}

interface CrownPlume {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  spread: number;
  height: number;
}

const COLUMN_COUNT = 56;
const TENSION = 0.032;
const DAMPING = 0.028;
const SPREAD = 0.24;

export function InteractiveMilkCan({ lang }: InteractiveMilkCanProps) {
  const isUr = lang === 'ur';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;

    // Coupled spring-damper columns for real liquid milk surface physics
    const backCols: WaveColumn[] = Array.from({ length: COLUMN_COUNT }, () => ({
      height: 0,
      target: 0,
      velocity: 0,
    }));
    const frontCols: WaveColumn[] = Array.from({ length: COLUMN_COUNT }, () => ({
      height: 0,
      target: 0,
      velocity: 0,
    }));

    const drops: MilkDrop[] = [];
    const crowns: CrownPlume[] = [];

    const state = {
      tiltX: 0,
      tiltY: 0,
      targetTiltX: 0,
      targetTiltY: 0,
      canRock: 0,
      canRockVel: 0,
      canBounce: 0,
      canBounceVel: 0,
      lidLift: 0,
      lidLiftVel: 0,
      sheenX: 0.35,
      lastPointerX: null as number | null,
      lastPointerY: null as number | null,
      isDown: false,
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(300, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const spawnDrops = (x: number, y: number, power: number, count: number) => {
      const capped = Math.min(count, 20);
      for (let i = 0; i < capped; i++) {
        if (drops.length > 90) drops.shift();
        const angle = -Math.PI * (0.14 + Math.random() * 0.72);
        const speed = (2.8 + Math.random() * 5.8) * Math.min(1.8, Math.max(0.55, power));
        drops.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y - Math.random() * 6,
          vx: Math.cos(angle) * speed * 1.15,
          vy: Math.sin(angle) * speed - 1.2,
          r: 2.2 + Math.random() * 5.4,
          alpha: 0.96,
          stretch: 1 + Math.random() * 0.4,
        });
      }
    };

    const splashAt = (x: number, y: number, strength: number, withDrops = true) => {
      const clampedX = Math.max(0, Math.min(width, x));
      const idx = Math.round((clampedX / width) * (COLUMN_COUNT - 1));
      const waterY = height * 0.67;

      const radius = 3;
      for (let offset = -radius; offset <= radius; offset++) {
        const i = idx + offset;
        if (i >= 0 && i < COLUMN_COUNT) {
          const falloff = 1 - Math.abs(offset) / (radius + 1);
          frontCols[i].velocity += strength * falloff * 1.15;
          backCols[Math.min(COLUMN_COUNT - 1, Math.max(0, i - 1))].velocity +=
            strength * falloff * 0.72;
        }
      }

      // Rock the 3D steel milk can responsively
      const normalizedX = clampedX / width - 0.5;
      state.canRockVel -= normalizedX * Math.min(0.08, Math.abs(strength) * 0.0022);
      state.canBounceVel += Math.min(3.5, Math.abs(strength) * 0.08);
      state.lidLiftVel += Math.min(4.2, Math.abs(strength) * 0.14);

      if (withDrops) {
        const intensity = Math.min(1.7, Math.abs(strength) / 14);
        spawnDrops(clampedX, Math.min(y, waterY + 12), intensity, Math.round(7 + intensity * 7));
        if (crowns.length < 6) {
          crowns.push({
            x: clampedX,
            y: waterY + 4,
            life: 0,
            maxLife: 28,
            spread: 26 + intensity * 28,
            height: 28 + intensity * 38,
          });
        }
      }
    };

    const updateWaveArray = (cols: WaveColumn[]) => {
      for (let i = 0; i < COLUMN_COUNT; i++) {
        const x = cols[i].target - cols[i].height;
        cols[i].velocity += TENSION * x - DAMPING * cols[i].velocity;
        cols[i].height += cols[i].velocity;
        // Safety clamp so waves stay dramatic without exploding
        cols[i].height = Math.max(-56, Math.min(56, cols[i].height));
      }

      const lDeltas = new Array<number>(COLUMN_COUNT).fill(0);
      const rDeltas = new Array<number>(COLUMN_COUNT).fill(0);

      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < COLUMN_COUNT; i++) {
          if (i > 0) {
            lDeltas[i] = SPREAD * (cols[i].height - cols[i - 1].height);
            cols[i - 1].velocity += lDeltas[i];
          }
          if (i < COLUMN_COUNT - 1) {
            rDeltas[i] = SPREAD * (cols[i].height - cols[i + 1].height);
            cols[i + 1].velocity += rDeltas[i];
          }
        }
        for (let i = 0; i < COLUMN_COUNT; i++) {
          if (i > 0) cols[i - 1].height += lDeltas[i];
          if (i < COLUMN_COUNT - 1) cols[i + 1].height += rDeltas[i];
        }
      }
    };

    const drawBackdrop = (t: number) => {
      // Sunlit sky -> golden morning glow -> vibrant emerald pasture
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#c8e8b8');
      sky.addColorStop(0.28, '#f6f3d0');
      sky.addColorStop(0.54, '#7ac648');
      sky.addColorStop(0.76, '#1f8a2c');
      sky.addColorStop(1, '#0c4a18');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Soft radiant golden morning sun behind the milk can
      const sunX = width * (0.5 + state.tiltX * 0.08);
      const sunY = height * 0.28;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, width * 0.56);
      sunGrad.addColorStop(0, 'rgba(255, 250, 210, 0.96)');
      sunGrad.addColorStop(0.32, 'rgba(255, 232, 138, 0.58)');
      sunGrad.addColorStop(0.7, 'rgba(130, 218, 86, 0.14)');
      sunGrad.addColorStop(1, 'rgba(20, 116, 37, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft rolling sunlit hills
      ctx.fillStyle = 'rgba(34, 136, 42, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.62);
      ctx.quadraticCurveTo(width * 0.28, height * 0.46, width * 0.58, height * 0.56);
      ctx.quadraticCurveTo(width * 0.82, height * 0.62, width, height * 0.49);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Subtle drifting sunlit pollen glints
      for (let i = 0; i < 12; i++) {
        const px = ((i * 97 + t * (10 + (i % 4) * 3)) % (width + 40)) - 20;
        const py = height * (0.14 + (i % 5) * 0.09) + Math.sin(t * 1.4 + i) * 10;
        const r = 1.6 + (i % 3) * 1.1;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 252, 220, 0.45)';
        ctx.fill();
      }
    };

    const drawMilkWave = (cols: WaveColumn[], baseY: number, isFront: boolean) => {
      const step = width / (COLUMN_COUNT - 1);

      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, baseY + cols[0].height);

      for (let i = 0; i < COLUMN_COUNT - 1; i++) {
        const x1 = i * step;
        const y1 = baseY + cols[i].height;
        const x2 = (i + 1) * step;
        const y2 = baseY + cols[i + 1].height;
        const xc = (x1 + x2) * 0.5;
        const yc = (y1 + y2) * 0.5;
        ctx.quadraticCurveTo(x1, y1, xc, yc);
      }

      ctx.lineTo(width, baseY + cols[COLUMN_COUNT - 1].height);
      ctx.lineTo(width, height);
      ctx.closePath();

      const milkGrad = ctx.createLinearGradient(0, baseY - 26, 0, height);
      if (isFront) {
        milkGrad.addColorStop(0, '#ffffff');
        milkGrad.addColorStop(0.24, '#fbfcf6');
        milkGrad.addColorStop(0.68, '#eaf0e6');
        milkGrad.addColorStop(1, '#d5e2d0');
      } else {
        milkGrad.addColorStop(0, 'rgba(255, 255, 252, 0.92)');
        milkGrad.addColorStop(0.5, 'rgba(232, 240, 226, 0.85)');
        milkGrad.addColorStop(1, 'rgba(196, 214, 188, 0.82)');
      }
      ctx.fillStyle = milkGrad;
      ctx.fill();

      // Glossy wet rim highlight on milk crest
      ctx.beginPath();
      ctx.moveTo(0, baseY + cols[0].height);
      for (let i = 0; i < COLUMN_COUNT - 1; i++) {
        const x1 = i * step;
        const y1 = baseY + cols[i].height;
        const x2 = (i + 1) * step;
        const y2 = baseY + cols[i + 1].height;
        ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
      }
      ctx.strokeStyle = isFront ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 246, 0.72)';
      ctx.lineWidth = isFront ? 3.2 : 1.8;
      ctx.stroke();

      // Subtle creamy reflection curves inside foreground milk
      if (isFront) {
        ctx.beginPath();
        for (let i = 2; i < COLUMN_COUNT - 2; i += 4) {
          const x = i * step;
          const y = baseY + cols[i].height + 16;
          ctx.moveTo(x - 10, y);
          ctx.quadraticCurveTo(x, y - 3, x + 10, y + 1);
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    const drawSteelMilkCan = (t: number) => {
      const canW = Math.min(width * 0.44, 190);
      const canH = canW * 1.28;
      const cx = width * 0.5 + state.tiltX * 14;
      const cy = height * 0.55 + Math.sin(t * 1.5) * 3.5 + state.canBounce;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(state.canRock);

      // Warm contact shadow sitting in the milk pool
      ctx.beginPath();
      ctx.ellipse(0, canH * 0.34, canW * 0.62, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(110, 132, 108, 0.32)';
      ctx.fill();

      // Side handles (left & right arched brushed steel)
      const handleY = -canH * 0.17;
      ctx.strokeStyle = '#6f7c78';
      ctx.lineWidth = Math.max(5.5, canW * 0.038);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * canW * 0.43, handleY - 12);
        ctx.bezierCurveTo(
          dir * canW * 0.66,
          handleY - 22,
          dir * canW * 0.66,
          handleY + 26,
          dir * canW * 0.47,
          handleY + 22
        );
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = '#eef4f0';
        ctx.lineWidth = Math.max(2, canW * 0.014);
        ctx.moveTo(dir * canW * 0.44, handleY - 13);
        ctx.bezierCurveTo(
          dir * canW * 0.63,
          handleY - 21,
          dir * canW * 0.63,
          handleY + 24,
          dir * canW * 0.48,
          handleY + 20
        );
        ctx.stroke();
        ctx.strokeStyle = '#6f7c78';
        ctx.lineWidth = Math.max(5.5, canW * 0.038);
      }

      // Main cylindrical body with shifting metallic specular highlight
      const sheen = Math.max(0.18, Math.min(0.82, state.sheenX));
      const bodyGrad = ctx.createLinearGradient(-canW * 0.5, 0, canW * 0.5, 0);
      bodyGrad.addColorStop(0, '#4f5a55');
      bodyGrad.addColorStop(Math.max(0.05, sheen - 0.18), '#aab6af');
      bodyGrad.addColorStop(sheen, '#f8fcf9');
      bodyGrad.addColorStop(Math.min(0.95, sheen + 0.12), '#c4cec8');
      bodyGrad.addColorStop(0.78, '#6f7b75');
      bodyGrad.addColorStop(1, '#3f4944');

      // Rounded bottom to shoulder silhouette
      const halfW = canW * 0.49;
      const shoulderY = -canH * 0.12;
      const neckW = canW * 0.30;
      const neckTopY = -canH * 0.36;
      const bottomY = canH * 0.44;

      ctx.beginPath();
      ctx.moveTo(-halfW, bottomY);
      ctx.lineTo(-halfW, shoulderY + 18);
      ctx.quadraticCurveTo(-halfW, shoulderY - 8, -neckW, -canH * 0.24);
      ctx.lineTo(-neckW, neckTopY);
      ctx.lineTo(neckW, neckTopY);
      ctx.lineTo(neckW, -canH * 0.24);
      ctx.quadraticCurveTo(halfW, shoulderY - 8, halfW, shoulderY + 18);
      ctx.lineTo(halfW, bottomY);
      ctx.closePath();
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Subtle warm green meadow reflection along lower steel curve
      const grassRefl = ctx.createLinearGradient(0, canH * 0.08, 0, bottomY);
      grassRefl.addColorStop(0, 'rgba(65, 165, 52, 0)');
      grassRefl.addColorStop(0.7, 'rgba(72, 162, 54, 0.22)');
      grassRefl.addColorStop(1, 'rgba(255, 255, 255, 0.38)');
      ctx.fillStyle = grassRefl;
      ctx.fill();

      // Brushed horizontal metal rings / seams
      for (const ry of [shoulderY + 20, canH * 0.28]) {
        ctx.beginPath();
        ctx.moveTo(-halfW, ry);
        ctx.lineTo(halfW, ry);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-halfW, ry + 2.5);
        ctx.lineTo(halfW, ry + 2.5);
        ctx.strokeStyle = 'rgba(30, 48, 36, 0.28)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Neck collar
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(-neckW * 1.07, neckTopY - 4, neckW * 2.14, 14, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Interactive bouncy dome lid (pops slightly on splash/tap!)
      const lidOffset = -Math.max(0, state.lidLift);
      ctx.save();
      ctx.translate(0, lidOffset);
      ctx.rotate(state.canRock * 0.65);

      const lidGrad = ctx.createLinearGradient(-neckW * 1.15, 0, neckW * 1.15, 0);
      lidGrad.addColorStop(0, '#5a6660');
      lidGrad.addColorStop(0.32, '#eef5f0');
      lidGrad.addColorStop(0.62, '#c8d2cc');
      lidGrad.addColorStop(1, '#48544e');

      ctx.beginPath();
      ctx.ellipse(0, neckTopY - 6, neckW * 1.08, 12, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(neckW * 1.08, neckTopY + 3);
      ctx.ellipse(0, neckTopY + 3, neckW * 1.08, 7, 0, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = lidGrad;
      ctx.fill();

      // Golden morning rim light on top of lid
      ctx.beginPath();
      ctx.ellipse(0, neckTopY - 6, neckW * 0.94, 8, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = 'rgba(255, 242, 168, 0.92)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    const drawCrowns = () => {
      for (let i = crowns.length - 1; i >= 0; i--) {
        const c = crowns[i];
        c.life += 1;
        const p = c.life / c.maxLife;
        if (p >= 1) {
          crowns.splice(i, 1);
          continue;
        }
        const alpha = (1 - p) * 0.92;
        const lift = Math.sin(p * Math.PI) * c.height;
        const spread = c.spread * (0.45 + p * 0.85);

        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(c.x + dir * (spread * 0.25), c.y + 8);
          ctx.quadraticCurveTo(
            c.x + dir * (spread * 0.9),
            c.y - lift * 0.45,
            c.x + dir * (spread * 1.15),
            c.y - lift
          );
          ctx.quadraticCurveTo(
            c.x + dir * (spread * 0.48),
            c.y - lift * 0.35,
            c.x + dir * (spread * 0.05),
            c.y + 6
          );
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const drawDrops = (waterY: number) => {
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 0.36; // gravity
        d.x += d.vx;
        d.y += d.vy;

        // Re-splash gently when droplets land back inside the milk surface
        if (d.y >= waterY + 6 && d.vy > 0) {
          const colIdx = Math.round((Math.max(0, Math.min(width, d.x)) / width) * (COLUMN_COUNT - 1));
          if (frontCols[colIdx]) {
            frontCols[colIdx].velocity += Math.min(8, d.r * 1.15);
          }
          drops.splice(i, 1);
          continue;
        }

        if (d.x < -30 || d.x > width + 30 || d.y > height + 30) {
          drops.splice(i, 1);
          continue;
        }

        // Teardrop glossy milk droplet aligned with velocity vector
        const angle = Math.atan2(d.vy, d.vx);
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, d.r * d.stretch, d.r * 0.82, 0, 0, Math.PI * 2);
        const dropGrad = ctx.createRadialGradient(-d.r * 0.3, -d.r * 0.25, 0.5, 0, 0, d.r * 1.2);
        dropGrad.addColorStop(0, '#ffffff');
        dropGrad.addColorStop(0.72, '#f5f8f2');
        dropGrad.addColorStop(1, '#dae5d4');
        ctx.fillStyle = dropGrad;
        ctx.fill();
        ctx.restore();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      state.isDown = true;
      state.lastPointerX = px;
      state.lastPointerY = py;
      setHasInteracted(true);
      splashAt(px, py, 24, true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const nx = Math.max(0, Math.min(1, px / rect.width));
      const ny = Math.max(0, Math.min(1, py / rect.height));

      state.targetTiltX = (nx - 0.5) * 2;
      state.targetTiltY = (ny - 0.5) * 2;
      state.sheenX = 0.22 + nx * 0.56;

      if (state.lastPointerX !== null && state.lastPointerY !== null) {
        const dx = px - state.lastPointerX;
        const dy = py - state.lastPointerY;
        const speed = Math.hypot(dx, dy);
        if (speed > 2) {
          const power = Math.min(20, speed * (state.isDown ? 0.95 : 0.42));
          splashAt(px, py, dy >= 0 ? power : -power * 0.65, state.isDown || speed > 14);
          if (state.isDown) setHasInteracted(true);
        }
      }

      state.lastPointerX = px;
      state.lastPointerY = py;
    };

    const onPointerUp = () => {
      state.isDown = false;
      state.lastPointerX = null;
      state.lastPointerY = null;
    };

    const onPointerLeave = () => {
      state.isDown = false;
      state.targetTiltX = 0;
      state.targetTiltY = 0;
      state.lastPointerX = null;
      state.lastPointerY = null;
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointercancel', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', resize);

    // Subtle welcome milk ripple so it immediately looks alive
    splashAt(width * 0.28, height * 0.67, 13, false);
    splashAt(width * 0.72, height * 0.67, 11, false);

    const tick = (timeMs: number) => {
      const t = timeMs * 0.001;

      // Smooth spring interpolation for tilt, steel can rock, bounce, and lid lift
      state.tiltX += (state.targetTiltX - state.tiltX) * 0.08;
      state.tiltY += (state.targetTiltY - state.tiltY) * 0.08;

      state.canRockVel += -state.canRock * 0.065;
      state.canRockVel *= 0.88;
      state.canRock += state.canRockVel;
      state.canRock = Math.max(-0.18, Math.min(0.18, state.canRock));

      state.canBounceVel += -state.canBounce * 0.14;
      state.canBounceVel *= 0.82;
      state.canBounce += state.canBounceVel;

      state.lidLiftVel += -state.lidLift * 0.16;
      state.lidLiftVel *= 0.78;
      state.lidLift += state.lidLiftVel;

      // Gentle ambient milk wave breathing even when idle
      if (!prefersReduced) {
        const idleIdx = Math.floor(((Math.sin(t * 0.7) * 0.5 + 0.5)) * (COLUMN_COUNT - 1));
        frontCols[idleIdx].velocity += Math.sin(t * 2.1) * 0.42;
        backCols[COLUMN_COUNT - 1 - idleIdx].velocity += Math.cos(t * 1.7) * 0.35;
      }

      updateWaveArray(backCols);
      updateWaveArray(frontCols);

      const backBaseY = height * 0.63 + state.tiltY * 5;
      const frontBaseY = height * 0.69 + state.tiltY * 8;

      drawBackdrop(t);
      drawMilkWave(backCols, backBaseY, false);
      drawSteelMilkCan(t);
      drawCrowns();
      drawMilkWave(frontCols, frontBaseY, true);
      drawDrops(frontBaseY);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={
        isUr
          ? 'متحرک 3D دودھ کا کین — ہلانے اور چھلکانے کے لیے ٹچ یا ڈریگ کریں'
          : 'Interactive 3D milk can and splashing liquid milk — touch or drag to splash'
      }
      className="relative w-full h-full min-h-[340px] lg:min-h-full overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing bg-[#1f8a2c]"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Quiet minimal interaction cue that fades once touched */}
      <div
        className={`pointer-events-none absolute bottom-3 inset-x-0 flex justify-center transition-opacity duration-500 ${
          hasInteracted ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span className="text-[11px] font-semibold text-[#174620]/70 tracking-tight">
          {isUr ? 'دودھ ہلانے کے لیے ٹچ یا سوائپ کریں' : 'Touch or drag to splash the milk'}
        </span>
      </div>
    </div>
  );
}
