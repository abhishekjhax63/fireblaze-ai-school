"use client";

import { useEffect } from "react";
import { sampleEnvironment } from "@/lib/environment";
import { isCoarsePointer, scroll } from "@/lib/scene-store";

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
 * Pointer response lives in <SolarTouch />; this component owns only the sky.
 */
export default function Environment() {
  useEffect(() => {
    const root = document.documentElement;
    // Writing a token onto <html> invalidates style for the entire document, so
    // on touch hardware the update is rationed rather than run every frame: the
    // sky still tracks the scroll, at a cadence a phone holds without dropping
    // frames. The larger step is imperceptible on a gradient this soft.
    const coarse = isCoarsePointer();
    const STEP = coarse ? 0.003 : 0.0004;
    const MIN_MS = coarse ? 80 : 0;
    let raf = 0;
    let last = -1;
    let lastWrite = 0;

    const tick = (now: number) => {
      const p = scroll.progress;
      // Only rewrite the variables when the journey has actually advanced —
      // setting them touches style for the entire document.
      const due = now - lastWrite >= MIN_MS;
      if (due && (last < 0 || Math.abs(p - last) > STEP)) {
        last = p;
        lastWrite = now;
        const { vars } = sampleEnvironment(p);
        for (const key in vars) root.style.setProperty(key, vars[key]);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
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
