"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { sceneStore } from "@/lib/scene-store";
import GlobeFallback from "./GlobeFallback";

// WebGL only ever runs in the browser, and never during SSR.
const GlobeCanvas = dynamic(() => import("./GlobeCanvas"), { ssr: false });

export default function SiteGlobe() {
  const { reduced } = useSyncExternalStore(
    sceneStore.subscribe,
    sceneStore.get,
    sceneStore.server,
  );

  return reduced ? <GlobeFallback /> : <GlobeCanvas />;
}
