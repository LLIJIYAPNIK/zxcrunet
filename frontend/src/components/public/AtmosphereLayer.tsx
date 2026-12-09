"use client";

import { useEffect, useRef } from "react";

export const PARTICLE_MODES = [
  "none",
  "flashes",
  "bokeh",
  "rain",
  "champagne",
  "stars",
  "fireflies",
] as const;
export type ParticleMode = (typeof PARTICLE_MODES)[number];

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  life: number;
  maxLife: number;
};

/**
 * Lightweight ambient Canvas layer (flashes, bokeh, rain, champagne, stars, fireflies)
 * plus optional GPU-composited cursor spotlight. Pauses when hidden or reduced motion is set.
 */
export function AtmosphereLayer({
  mode = "none",
  spotlight = false,
  paused = false,
  contained = false,
  accentColor = "#ebc1c2",
}: {
  mode?: ParticleMode;
  spotlight?: boolean;
  paused?: boolean;
  /** When true, positions inside the parent container rather than fixed to the viewport. */
  contained?: boolean;
  accentColor?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!spotlight || paused || contained) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = spotRef.current;
    if (!node) return;
    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const tick = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      node.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [spotlight, paused, contained]);

  useEffect(() => {
    if (mode === "none" || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const count =
      mode === "rain" ? 72 : mode === "stars" ? 64 : mode === "flashes" ? 10 : 34;

    const spawn = (init = false): Particle => ({
      x: Math.random() * w,
      y: init ? Math.random() * h : mode === "champagne" ? h + 10 : -10,
      vx: mode === "rain" ? -1.4 : (Math.random() - 0.5) * 0.45,
      vy:
        mode === "rain"
          ? 7 + Math.random() * 6
          : mode === "champagne"
            ? -(0.6 + Math.random() * 1.1)
            : (Math.random() - 0.5) * 0.35,
      r:
        mode === "bokeh"
          ? 14 + Math.random() * 28
          : mode === "flashes"
            ? 24 + Math.random() * 44
            : mode === "rain"
              ? 1
              : 1.5 + Math.random() * 2.8,
      alpha: 0.25 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      life: init ? Math.random() * 120 : 0,
      maxLife: 40 + Math.random() * 140,
    });

    const list: Particle[] = Array.from({ length: count }, () => spawn(true));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of list) {
        if (mode === "flashes") {
          p.life += 1;
          if (p.life > p.maxLife) {
            p.x = Math.random() * w;
            p.y = Math.random() * h;
            p.life = 0;
            p.maxLife = 75 + Math.random() * 140;
          }
          const peak = p.life < 10 ? p.life / 10 : Math.max(0, 1 - (p.life - 10) / 26);
          if (peak > 0.01) {
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * (0.6 + peak));
            g.addColorStop(0, `rgba(255,250,252,${(peak * 0.72).toFixed(3)})`);
            g.addColorStop(0.4, `rgba(255,226,227,${(peak * 0.26).toFixed(3)})`);
            g.addColorStop(1, "rgba(255,226,227,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
          continue;
        }

        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -40) p.x = w + 40;
        if (p.x > w + 40) p.x = -40;
        if (p.y < -40) p.y = h + 40;
        if (p.y > h + 40) p.y = -40;

        const twinkle = 0.5 + 0.5 * Math.sin(t * 0.002 + p.phase);
        if (mode === "rain") {
          ctx.strokeStyle = `rgba(184, 211, 248, ${(p.alpha * 0.35).toFixed(2)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4, p.y + 18);
          ctx.stroke();
        } else if (mode === "bokeh") {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, `rgba(255, 180, 108, ${(p.alpha * 0.22 * twinkle).toFixed(3)})`);
          g.addColorStop(1, "rgba(255, 180, 108, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === "champagne") {
          ctx.strokeStyle = `rgba(240, 216, 168, ${(p.alpha * 0.55).toFixed(2)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
        } else if (mode === "fireflies") {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
          g.addColorStop(0, `rgba(200, 255, 196, ${(0.8 * twinkle).toFixed(3)})`);
          g.addColorStop(1, "rgba(200, 255, 196, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // stars
          ctx.fillStyle = `rgba(255, 246, 252, ${(p.alpha * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [mode, paused]);

  const posClass = contained ? "absolute inset-0" : "fixed inset-0";

  return (
    <>
      {mode !== "none" && !paused && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`${posClass} pointer-events-none z-20 size-full`}
        />
      )}
      {spotlight && !paused && !contained && (
        <div
          ref={spotRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-30 -mt-[300px] -ml-[300px] size-[600px] will-change-transform"
          style={{
            background: `radial-gradient(circle at 50% 50%, color-mix(in srgb, ${accentColor} 14%, transparent), transparent 68%)`,
          }}
        />
      )}
    </>
  );
}
