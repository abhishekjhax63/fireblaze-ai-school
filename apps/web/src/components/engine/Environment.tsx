"use client";

import { useEffect, useSyncExternalStore } from "react";
import { sceneStore } from "@/lib/scene-store";

/**
 * The scroll-controlled cinematic environment.
 *
 * One fixed backdrop whose gradient phase follows the active section, plus an
 * environmental bloom and a fine film grain across the whole document.
 *
 * The phase is also mirrored onto <html> as `data-phase`, which is what flips
 * the design tokens for the obsidian finale — the tokens have to live on a
 * common ancestor of the content, not on this sibling backdrop.
 */
export default function Environment() {
  const { phase } = useSyncExternalStore(
    sceneStore.subscribe,
    sceneStore.get,
    sceneStore.server,
  );

  useEffect(() => {
    document.documentElement.dataset.phase = String(phase);
  }, [phase]);

  return (
    <>
      <div className="env-stage" data-phase={phase} aria-hidden />
      <div className="env-bloom" aria-hidden />
      <div className="grain-fixed" aria-hidden />
    </>
  );
}
