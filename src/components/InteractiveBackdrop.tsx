import React, { useEffect, useRef } from 'react';

interface InteractiveBackdropProps {
  velvetLamp: boolean;
  motionEnabled: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  hue: 'rose' | 'pearl' | 'lilac' | 'gold';
  kind: 'orb' | 'spark';
  phase: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

/**
 * Full-viewport mouse-reactive luminous silk-pearl & stardust canvas backdrop.
 * - Tracks pointer with damped spring aura spotlight
 * - Floats iridescent pearl motes & 4-point sparkles that swirl/repel near cursor
 * - Connects nearby particles with delicate rose-gold filaments around the pointer
 * - Spawns silk water ripples on click anywhere on the open backdrop
 */
export const InteractiveBackdrop: React.FC<InteractiveBackdropProps> = ({
  velvetLamp,
  motionEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ velvetLamp, motionEnabled });
  propsRef.current = { velvetLamp, motionEnabled };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const hues: Particle['hue'][] = ['rose', 'pearl', 'lilac', 'gold'];
    const count = Math.min(54, Math.max(28, Math.round((width * height) / 28000)));
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.14 - Math.random() * 0.25,
      r: i % 5 === 0 ? 3 + Math.random() * 3.5 : 1.4 + Math.random() * 2.4,
      alpha: 0.35 + Math.random() * 0.45,
      hue: hues[i % hues.length],
      kind: i % 4 === 0 ? 'spark' : 'orb',
      phase: Math.random() * Math.PI * 2,
    }));

    const ripples: Ripple[] = [];
    const pointer = {
      tx: width * 0.5,
      ty: height * 0.42,
      x: width * 0.5,
      y: height * 0.42,
      active: false,
      lastRippleAt: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
      const now = performance.now();
      if (propsRef.current.motionEnabled && now - pointer.lastRippleAt > 260) {
        pointer.lastRippleAt = now;
        ripples.push({ x: e.clientX, y: e.clientY, r: 8, alpha: 0.22 });
        if (ripples.length > 8) ripples.shift();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!propsRef.current.motionEnabled) return;
      ripples.push({ x: e.clientX, y: e.clientY, r: 10, alpha: 0.42 });
      if (ripples.length > 10) ripples.shift();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    const drawFourPointStar = (x: number, y: number, r: number, color: string, a: number) => {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      ctx.beginPath();
      const inner = r * 0.28;
      for (let i = 0; i < 8; i++) {
        const rad = (i * Math.PI) / 4;
        const dist = i % 2 === 0 ? r : inner;
        const px = x + Math.cos(rad) * dist;
        const py = y + Math.sin(rad) * dist;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const colorFor = (hue: Particle['hue'], night: boolean) => {
      if (night) {
        switch (hue) {
          case 'rose':
            return '#f7a6c4';
          case 'lilac':
            return '#cbb5f6';
          case 'gold':
            return '#f2d99b';
          default:
            return '#fff4fa';
        }
      }
      switch (hue) {
        case 'rose':
          return '#e67da3';
        case 'lilac':
          return '#b99ce0';
        case 'gold':
          return '#e0b978';
        default:
          return '#ffffff';
      }
    };

    let rafId = 0;
    let time = 0;

    const renderFrame = () => {
      const { velvetLamp: night, motionEnabled: animated } = propsRef.current;
      const shouldMove = animated && !prefersReduced;
      if (shouldMove) time += 0.012;

      // Smooth damped pointer follow
      pointer.x += (pointer.tx - pointer.x) * 0.085;
      pointer.y += (pointer.ty - pointer.y) * 0.085;

      ctx.clearRect(0, 0, width, height);

      // 1. Flowing ambient silk aurora blobs
      const ax = width * (0.18 + Math.sin(time * 0.42) * 0.08);
      const ay = height * (0.22 + Math.cos(time * 0.36) * 0.08);
      const bx = width * (0.82 + Math.cos(time * 0.35) * 0.09);
      const by = height * (0.76 + Math.sin(time * 0.44) * 0.08);
      const cx = width * (0.56 + Math.sin(time * 0.28 + 1.4) * 0.12);
      const cy = height * (0.16 + Math.cos(time * 0.31) * 0.09);

      const drawBlob = (x: number, y: number, rad: number, inner: string, mid: string) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, inner);
        g.addColorStop(0.45, mid);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      };

      if (night) {
        drawBlob(ax, ay, Math.max(width, height) * 0.5, 'rgba(218, 126, 174, 0.26)', 'rgba(130, 82, 166, 0.12)');
        drawBlob(bx, by, Math.max(width, height) * 0.52, 'rgba(148, 114, 214, 0.24)', 'rgba(64, 42, 110, 0.1)');
        drawBlob(cx, cy, Math.max(width, height) * 0.42, 'rgba(232, 188, 134, 0.15)', 'rgba(182, 118, 146, 0.05)');
      } else {
        drawBlob(ax, ay, Math.max(width, height) * 0.52, 'rgba(255, 198, 218, 0.62)', 'rgba(252, 224, 236, 0.28)');
        drawBlob(bx, by, Math.max(width, height) * 0.54, 'rgba(222, 206, 250, 0.56)', 'rgba(238, 228, 255, 0.24)');
        drawBlob(cx, cy, Math.max(width, height) * 0.46, 'rgba(255, 232, 208, 0.52)', 'rgba(255, 240, 226, 0.18)');
      }

      // 2. Interactive cursor silk spotlight
      const spotR = pointer.active ? 340 : 250;
      const sg = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, spotR);
      if (night) {
        sg.addColorStop(0, pointer.active ? 'rgba(248, 168, 206, 0.28)' : 'rgba(202, 152, 228, 0.12)');
        sg.addColorStop(0.5, 'rgba(196, 146, 232, 0.08)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        sg.addColorStop(0, pointer.active ? 'rgba(255, 174, 204, 0.48)' : 'rgba(255, 200, 220, 0.22)');
        sg.addColorStop(0.42, 'rgba(228, 204, 252, 0.24)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, width, height);

      // 3. Expanding silk ripples from pointer movement / click
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (shouldMove) {
          rp.r += 2.6;
          rp.alpha *= 0.962;
        }
        if (rp.alpha < 0.015) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = night
          ? `rgba(246, 198, 222, ${rp.alpha})`
          : `rgba(222, 118, 158, ${rp.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Floating pearl motes, 4-point sparkles & cursor-responsive filaments
      const nearParticles: Particle[] = [];
      for (const p of particles) {
        if (shouldMove) {
          p.x += p.vx + Math.sin(time + p.phase) * 0.14;
          p.y += p.vy;

          // Gentle interactive repel / swirl around cursor
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 160 && dist > 1) {
              const force = ((160 - dist) / 160) * 1.4;
              p.x += (dx / dist) * force + (-dy / dist) * force * 0.22;
              p.y += (dy / dist) * force + (dx / dist) * force * 0.22;
            }
            if (dist < 185) nearParticles.push(p);
          }

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const twinkle = 0.72 + Math.sin(time * 2.1 + p.phase) * 0.28;
        const color = colorFor(p.hue, night);
        if (p.kind === 'spark') {
          drawFourPointStar(p.x, p.y, p.r * 2.1, color, p.alpha * twinkle);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha * twinkle * (night ? 0.85 : 0.72);
          const pg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.2);
          pg.addColorStop(0, color);
          pg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Whisper-thin rose-gold constellation threads near pointer
      if (pointer.active && nearParticles.length > 0) {
        ctx.save();
        for (const p of nearParticles) {
          const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          const a = (1 - dist / 185) * (night ? 0.34 : 0.26);
          ctx.strokeStyle = night
            ? `rgba(244, 196, 218, ${a})`
            : `rgba(218, 122, 162, ${a})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (shouldMove) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    const restartListener = () => {
      window.cancelAnimationFrame(rafId);
      if (propsRef.current.motionEnabled && !prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        renderFrame();
      }
    };

    // Periodically ensure loop state matches prop toggles without recreating canvas
    const syncTimer = window.setInterval(() => {
      if (propsRef.current.motionEnabled && !prefersReduced && rafId === 0) {
        restartListener();
      }
    }, 500);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(syncTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [velvetLamp, motionEnabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
