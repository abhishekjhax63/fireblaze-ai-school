"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { sceneStore, supportsWebGL } from "@/lib/scene-store";
import GlobeFallback from "./GlobeFallback";
import WebGLBoundary from "./WebGLBoundary";

// WebGL only ever runs in the browser, and never during SSR.
const GlobeCanvas = dynamic(() => import("./GlobeCanvas"), { ssr: false });

export default function SiteGlobe() {
  const { reduced } = useSyncExternalStore(
    sceneStore.subscribe,
    sceneStore.get,
    sceneStore.server,
  );

  /**
   * `null` until probed. The canvas is deliberately never mounted on a device
   * that cannot create a context — mounting it there threw out of the root
   * layout and blanked the entire site.
   */
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => setWebgl(supportsWebGL()), []);

  if (reduced || webgl === false) return <GlobeFallback />;
  if (webgl === null) return null;

  return (
    <WebGLBoundary fallback={<GlobeFallback />}>
      <GlobeCanvas />
    </WebGLBoundary>
  );
}
