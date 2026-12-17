"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { brand, detectQuality, qualityRank } from "@/lib/scene-store";
import GlobeScene from "./GlobeScene";

/** Pixel-ratio ceiling per capability tier — the costliest single knob. */
const DPR: Record<number, [number, number]> = {
  4: [1, 2.0],
  3: [1, 1.9],
  2: [1, 1.5],
  1: [1, 1.25],
  0: [1, 1],
};

/**
 * The single WebGL canvas for the whole site.
 *
 * Full-viewport and fixed behind the content, with pointer events disabled so
 * it never steals a click from the page. Device tier decides the pixel ratio
 * and the shader cost.
 *
 * The render loop is parked entirely while the tab is hidden rather than left
 * running at the browser's throttled rate, so a backgrounded Fireblaze page
 * consumes no GPU at all.
 */
export default function GlobeCanvas() {
  const [quality] = useState(detectQuality);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const onVisibility = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[1]" aria-hidden>
      <Canvas
        dpr={DPR[qualityRank(quality)]}
        frameloop={active ? "always" : "never"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [3.2, 0.5, -2.3], fov: 34, near: 0.05, far: 200 }}
      >
        <Suspense fallback={null}>
          <GlobeScene quality={quality} />
        </Suspense>
      </Canvas>

      {process.env.NODE_ENV !== "production" && <BrandDebug />}
    </div>
  );
}

/**
 * DEV-ONLY. Reads the live `uBrandTransition` straight off the running scene so
 * the scroll-driven colour range can be checked against the reference stops
 * (0.00 blue · 0.25 leaving hero · 0.50 about · 0.75 · 1.00 branded). Because
 * `process.env.NODE_ENV` is inlined at build time this branch — including its
 * rAF loop — is removed entirely from the production bundle, so nothing ships
 * to visitors.
 */
function BrandDebug() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (ref.current) ref.current.textContent = brand.value.toFixed(3);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-[9999] rounded bg-black/75 px-2.5 py-1 font-mono text-[11px] leading-tight text-[#FFAA33]">
      uBrandTransition <span ref={ref}>0.000</span>
    </div>
  );
}
