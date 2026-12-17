"use client";

import { useEffect, useRef } from "react";
import { createLiquidGlass } from "@/lib/liquid-glass";
import { detectQuality, qualityRank, supportsWebGL } from "@/lib/scene-store";

/**
 * FIREBLAZE LIQUID GLASS — the optical cursor, mounted once for the whole site.
 *
 * A single full-viewport canvas sitting in its own layer between the planet and
 * the content, so the light it bends belongs to the environment and can never
 * touch a headline, a button, a form field or a photograph. It has no React
 * state of its own: the engine in `lib/liquid-glass.ts` is driven entirely from
 * pointer and rAF callbacks, so a moving cursor causes exactly zero re-renders.
 *
 * Desktop only. On touch devices, under reduced motion, or when the browser
 * cannot build a WebGL context it simply never starts — the native cursor and
 * the pixel-perfect glass surfaces carry the interface on their own.
 */
export default function LiquidGlass() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || coarse || reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!supportsWebGL()) return;

    let glass: ReturnType<typeof createLiquidGlass> = null;
    let observer: MutationObserver | null = null;

    const start = () => {
      glass = createLiquidGlass(canvas, {
        lowPower: qualityRank(detectQuality()) <= 1,
      });
    };

    // The loading sequence owns the whole document (and its own GL context).
    // Wait until it has released <html> before spending a single frame here.
    const root = document.documentElement;
    if (root.classList.contains("fb-intro")) {
      observer = new MutationObserver(() => {
        if (!root.classList.contains("fb-intro")) {
          observer?.disconnect();
          observer = null;
          start();
        }
      });
      observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    } else {
      start();
    }

    return () => {
      observer?.disconnect();
      glass?.destroy();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="liquid-glass" />;
}
