"use client";

import { useEffect, useRef } from "react";

// Lightweight canvas-based confetti. Avoids any npm confetti package to
// keep the bundle small and colors matched to the Japanese theme.
export function Confetti({ active, duration = 2400, pieces = 120 }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#FBBF24", "#F59E0B", "#DC2626", "#F43F5E", "#EC4899", "#A855F7", "#FDE68A"];

    const W = canvas.width;
    const H = canvas.height;
    const arr = [];
    for (let i = 0; i < pieces; i++) {
      arr.push({
        x: W / 2 + (Math.random() - 0.5) * 200 * dpr,
        y: H * 0.35 + (Math.random() - 0.5) * 80 * dpr,
        vx: (Math.random() - 0.5) * 9 * dpr,
        vy: -Math.random() * 8 * dpr - 2 * dpr,
        g: 0.18 * dpr,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        w: (6 + Math.random() * 8) * dpr,
        h: (8 + Math.random() * 12) * dpr,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const start = performance.now();
    const draw = (now) => {
      const t = now - start;
      ctx.clearRect(0, 0, W, H);

      for (const p of arr) {
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (t < duration + 800) {
        rafRef.current = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, W, H);
      }
    };
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, W, H);
    };
  }, [active, duration, pieces]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50" aria-hidden />;
}
