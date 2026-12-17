"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createOrangeMagic } from "@/lib/orange-magic";
import { detectQuality, sceneStore } from "@/lib/scene-store";

/**
 * FIREBLAZE ORANGE MAGIC — the signature pointer-reactive energy field.
 *
 * A full-viewport canvas in the Layer-2 slot: above the environment backdrop,
 * below the planet and the content, so the magic reads as warm light living
 * behind the Earth rather than an overlay on top of it.
 *
 * It owns no simulation maths of its own — the engine lives in
 * `lib/orange-magic.ts` and draws additively, so it can only ever add warm
 * orange light, never grey it. This component just mounts the canvas and hands
 * the engine the device tier. Everything is `pointer-events: none`, so it can
 * never intercept a click, a scroll or a hover.
 *
 * Skipped entirely under reduced motion, and lightened on low-power devices.
 */
export default function OrangeMagic() {
  const { reduced } = useSyncExternalStore(
    sceneStore.subscribe,
    sceneStore.get,
    sceneStore.server,
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let magic: ReturnType<typeof createOrangeMagic> = null;
    let observer: MutationObserver | null = null;

    const start = () => {
      magic = createOrangeMagic(canvas, { lowPower: detectQuality() === "low" });
      // A small burst near the primary action so the page greets the visitor
      // with a mote of brand light rather than an empty field.
      magic?.burst(window.innerWidth * 0.5, window.innerHeight * 0.62);
    };

    // The intro sequence owns its own canvas; running the magic underneath a
    // full-screen overlay would only steal frames from it. Wait until the
    // intro releases the document.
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
      magic?.destroy();
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 block h-full w-full"
      style={{ zIndex: 0 }}
    />
  );
}
