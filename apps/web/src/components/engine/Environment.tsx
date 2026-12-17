"use client";

import { useEffect } from "react";
import { sampleEnvironment } from "@/lib/environment";
import { scroll } from "@/lib/scene-store";

/**
 * The scroll-controlled cinematic environment.
 *
 * One fixed backdrop whose gradient is sampled from the continuous timeline in
 * lib/environment.ts — daylight → golden hour → sunset → blue hour → midnight →
 * sunrise — and written back to <html> as CSS custom properties every frame.
 * Because the tokens live on the root element they cascade to every surface on
 * the page, so the whole interface re-tones with the sky rather than switching
 * between fixed themes.
 *
 * It also owns the pointer-reactive specular sweep shared by every glass
 * surface, so individual components never need their own pointer listeners.
 */
export default function Environment() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    let last = -1;

    const tick = () => {
      const p = scroll.progress;
      // Only rewrite the variables when the journey has actually advanced —
      // setting them touches style for the entire document.
      if (last < 0 || Math.abs(p - last) > 0.0004) {
        last = p;
        const { vars } = sampleEnvironment(p);
        for (const key in vars) root.style.setProperty(key, vars[key]);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    /* Pointer-reactive surface lighting for the liquid glass: the specular
       origin (--mx/--my) and the normalised offset (--mxn/--myn) that the 3D
       card tilt is computed from, so no surface needs its own listener. */
    let current: HTMLElement | null = null;

    const onMove = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const el = target?.closest?.(
        ".glass, .glass-deep, .glass-soft, .brand-glass, .photo-frame",
      ) as HTMLElement | null;

      if (el !== current) {
        if (current) {
          current.style.setProperty("--mxn", "0");
          current.style.setProperty("--myn", "0");
        }
        current = el;
      }
      if (!el) return;

      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = (event.clientX - r.left) / r.width;
      const y = (event.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${x * 100}%`);
      el.style.setProperty("--my", `${y * 100}%`);
      el.style.setProperty("--mxn", (x * 2 - 1).toFixed(3));
      el.style.setProperty("--myn", (y * 2 - 1).toFixed(3));
    };
    document.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
      <div className="env-stage" aria-hidden />
      <div className="env-bloom" aria-hidden />
      <div className="grain-fixed" aria-hidden />
    </>
  );
}
