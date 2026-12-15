"use client";

import { Canvas } from "@react-three/fiber";
import type { RefObject } from "react";
import FragmentLogo, { type LoaderAnim } from "./FragmentLogo";

/**
 * Full-viewport WebGL layer for the intro. Kept full-screen (not a small box)
 * so the mark can expand past the frame during the cinematic portal without
 * ever being clipped.
 */
export default function LoaderScene({
  anim,
}: {
  anim: RefObject<LoaderAnim>;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      camera={{ position: [0, 0, 6.4], fov: 38, near: 0.1, far: 100 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <FragmentLogo anim={anim} />
    </Canvas>
  );
}
