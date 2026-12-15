"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { detectQuality } from "@/lib/scene-store";
import GlobeScene from "./GlobeScene";

/**
 * The single WebGL canvas for the whole site.
 *
 * Full-viewport and fixed behind the content, with pointer events disabled so
 * it never steals a click from the page. Device tier decides the pixel ratio
 * and the shader cost.
 */
export default function GlobeCanvas() {
  const [quality] = useState(detectQuality);

  return (
    <div className="pointer-events-none fixed inset-0 z-[1]" aria-hidden>
      <Canvas
        dpr={quality === "low" ? [1, 1.25] : [1, 1.9]}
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
    </div>
  );
}
