"use client";

import { useEffect, useRef } from "react";

type Mote = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  ox: number;
  oy: number;
  sway: number;
  swaySpeed: number;
  alpha: number;
};

type Bird = {
  x: number;
  y: number;
  baseY: number;
  dir: 1 | -1;
  speed: number;
  flap: number;
  flapSpeed: number;
  bob: number;
};

export default function AmbientLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // — dust motes —
    const count = Math.min(70, Math.floor(window.innerWidth / 22));
    const motes: Mote[] = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.6 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.08,
      vy: -(0.04 + Math.random() * 0.12),
      ox: 0,
      oy: 0,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.002 + Math.random() * 0.004,
      alpha: 0.12 + Math.random() * 0.3,
    }));

    // — birds —
    let birds: Bird[] = [];
    let nextFlock = performance.now() + 4000;

    const spawnFlock = () => {
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      const n = 5 + Math.floor(Math.random() * 4);
      const baseY = h * 0.1 + Math.random() * h * 0.3;
      const speed = 0.7 + Math.random() * 0.5;
      const startX = dir === 1 ? -80 : w + 80;
      for (let i = 0; i < n; i++) {
        const row = Math.ceil(i / 2);
        birds.push({
          x: startX - dir * row * 22 + (Math.random() - 0.5) * 8,
          y: baseY + row * 11 * (i % 2 === 0 ? 1 : -1),
          baseY: baseY + row * 11 * (i % 2 === 0 ? 1 : -1),
          dir,
          speed: speed + (Math.random() - 0.5) * 0.1,
          flap: Math.random() * Math.PI * 2,
          flapSpeed: 0.14 + Math.random() * 0.05,
          bob: Math.random() * Math.PI * 2,
        });
      }
    };

    // — interaction state —
    let mx = -1000;
    let my = -1000;
    let lastScroll = window.scrollY;
    let scrollVel = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const tick = (t: number) => {
      // smooth scroll velocity
      const sy = window.scrollY;
      scrollVel = scrollVel * 0.9 + (sy - lastScroll) * 0.1;
      lastScroll = sy;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#ffffff";

      // dust motes
      for (const m of motes) {
        m.sway += m.swaySpeed;

        // gentle mouse repulsion
        const dx = m.x - mx;
        const dy = m.y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < 110 * 110 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = ((110 - d) / 110) * 0.35;
          m.ox += (dx / d) * f;
          m.oy += (dy / d) * f;
        }
        m.ox *= 0.92;
        m.oy *= 0.92;

        m.x += m.vx + Math.sin(m.sway) * 0.15 + m.ox;
        m.y += m.vy + m.oy - scrollVel * 0.18;

        if (m.y < -12) { m.y = h + 12; m.x = Math.random() * w; }
        if (m.y > h + 12) { m.y = -12; m.x = Math.random() * w; }
        if (m.x < -12) m.x = w + 12;
        if (m.x > w + 12) m.x = -12;

        ctx.globalAlpha = m.alpha * (0.75 + Math.sin(m.sway * 1.7) * 0.25);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // birds
      if (t > nextFlock && birds.length === 0) spawnFlock();

      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      birds = birds.filter((b) => b.dir === 1 ? b.x < w + 120 : b.x > -120);
      if (birds.length === 0 && t > nextFlock) {
        nextFlock = t + 16000 + Math.random() * 16000;
      }
      for (const b of birds) {
        b.flap += b.flapSpeed;
        b.bob += 0.004;
        b.x += b.speed * b.dir;
        b.y = b.baseY + Math.sin(b.bob) * 9;

        const wing = Math.sin(b.flap) * 4;
        const s = 1 + Math.sin(b.flap * 0.1) * 0.1;
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.moveTo(b.x - 7 * s, b.y + wing);
        ctx.quadraticCurveTo(b.x - 3 * s, b.y - 2.5, b.x, b.y);
        ctx.quadraticCurveTo(b.x + 3 * s, b.y - 2.5, b.x + 7 * s, b.y + wing);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 mix-blend-difference"
    />
  );
}
