"use client";

import { useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// SECTIONS ENVIRONMENT — Scroll-reactive WebGL layer
// Sits at z-index:0, position:fixed, behind all section content.
// Renders a slow-moving particle field + depth fog that reacts to scroll.
// Distinct from AmbientCanvas (which handles the large fBm atmosphere blobs).
// This handles subtle foreground depth particles that give the sense of
// moving through a space as the user scrolls.
// ─────────────────────────────────────────────────────────────────────────────

export default function SectionsEnvironment() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.floor(window.innerWidth  * dpr);
      H = Math.floor(window.innerHeight * dpr);
      canvas.width  = W;
      canvas.height = H;
      canvas.style.width  = "100vw";
      canvas.style.height = "100vh";
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(document.documentElement);

    // Particle system — 55 particles, randomised depth/speed
    interface Particle {
      x: number; y: number;
      baseY: number;
      vx: number; vy: number;
      radius: number;
      opacity: number;
      depth: number; // 0 = far, 1 = near
      twinklePhase: number;
      twinkleSpeed: number;
    }

    const NUM = 55;
    const particles: Particle[] = Array.from({ length: NUM }, () => {
      const depth = Math.random();
      return {
        x:            Math.random() * W,
        y:            Math.random() * H,
        baseY:        Math.random() * H,
        vx:           (Math.random() - 0.5) * 0.12 * (depth + 0.3),
        vy:           (Math.random() - 0.5) * 0.06 * (depth + 0.3),
        radius:       depth * 1.4 + 0.3,
        opacity:      depth * 0.22 + 0.04,
        depth,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.008 + 0.003,
      };
    });

    let scroll = 0;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll = max > 0 ? window.scrollY / max : 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let raf = 0, last = 0;
    const FPS = 1000 / 24; // 24fps — smooth enough for particles

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (now - last < FPS) return;
      const dt = (now - last) / 1000;
      last = now;

      ctx.clearRect(0, 0, W, H);

      // Scroll parallax offset — deeper particles move less
      const scrollPx = scroll * H * 0.35;

      particles.forEach(p => {
        // Update twinkle
        p.twinklePhase += p.twinkleSpeed;
        const twinkle = Math.sin(p.twinklePhase) * 0.5 + 0.5;

        // Drift
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;

        // Parallax from scroll
        const displayY = ((p.y - scrollPx * p.depth + H * 2) % H + H) % H;

        const alpha = p.opacity * (0.5 + twinkle * 0.5);

        // Glow — larger, very faint halo
        const grd = ctx.createRadialGradient(
          p.x, displayY, 0,
          p.x, displayY, p.radius * 3.5
        );
        grd.addColorStop(0, `rgba(180,210,255,${alpha})`);
        grd.addColorStop(1, "rgba(180,210,255,0)");
        ctx.beginPath();
        ctx.arc(p.x, displayY, p.radius * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(p.x, displayY, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220,235,255,${Math.min(alpha * 1.8, 0.35)})`;
        ctx.fill();

        void dt; // silence unused warning
      });
    };

    raf = requestAnimationFrame(render);

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else { last = 0; raf = requestAnimationFrame(render); }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position:      "fixed",
        inset:         0,
        width:         "100%",
        height:        "100%",
        zIndex:        0,
        display:       "block",
        pointerEvents: "none",
        opacity:       0.55,
      }}
    />
  );
}
