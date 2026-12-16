"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createFluidSimulation } from "@/lib/fluid";
import { detectQuality, sceneStore, supportsWebGL } from "@/lib/scene-store";

/**
 * The pointer-reactive fluid smoke.
 *
 * A full-viewport canvas sitting in the Layer-2 slot — above the environment
 * backdrop, below the planet and the content — so the smoke reads as warm
 * illuminated atmosphere behind the Earth rather than an overlay on top of it.
 *
 * It owns no simulation maths of its own: it mounts the GPU engine in
 * lib/fluid.ts, feeds it the live `--env-darkness` token so the dye hue tracks
 * the day/night journey, and otherwise stays out of the way. Everything is
 * `pointer-events: none`, so it can never intercept a click, a scroll or a
 * hover.
 *
 * It is skipped for reduced motion, on devices without a usable WebGL context,
 * and when the engine reports that float render targets are unavailable — in
 * each case the static environment is left exactly as it was.
 */
export default function FluidSmoke() {
  const { reduced } = useSyncExternalStore(
    sceneStore.subscribe,
    sceneStore.get,
    sceneStore.server,
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (reduced || failed) return;
    if (!supportsWebGL()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    // A coarse pointer / small screen still gets the smoke, just at a lighter
    // simulation and dye resolution.
    const lowPower = detectQuality() === "low";

    let sim: ReturnType<typeof createFluidSimulation> = null;
    let observer: MutationObserver | null = null;

    const start = () => {
      sim = createFluidSimulation(canvas, {
        simResolution: lowPower ? 96 : 160,
        dyeResolution: lowPower ? 256 : 384,
        splatRadius: lowPower ? 0.3 : 0.22,
        getDarkness: () => {
          // Read the inline custom property rather than getComputedStyle: the
          // environment owns it on the root element, so this is a cheap string
          // read with no style recalculation in the frame loop.
          const raw = document.documentElement.style.getPropertyValue(
            "--env-darkness",
          );
          const v = parseFloat(raw);
          return Number.isFinite(v) ? v : 0;
        },
      });
      if (!sim) setFailed(true);
    };

    // The loading sequence already owns a WebGL canvas; running the simulation
    // underneath a full-screen overlay would only steal frames from it. Wait
    // until the intro releases the document, then start.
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
      sim?.destroy();
    };
  }, [reduced, failed]);

  if (reduced || failed) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 block h-full w-full"
      style={{ zIndex: 0, opacity: 0.82 }}
    />
  );
}
