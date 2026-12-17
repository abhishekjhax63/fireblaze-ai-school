"use client";

import { useEffect, useRef } from "react";
import { createEnergyField, type FieldMode } from "@/lib/energy-field";
import { detectQuality, qualityRank, sceneStore } from "@/lib/scene-store";

/**
 * Homepage section index → interaction mode (0-based, DOM order). Every section
 * shares the Fireblaze orange identity; what changes is how the field behaves,
 * so scrolling never repeats one identical effect.
 */
const HOMEPAGE_MODES: FieldMode[] = [
  "energy", // 01 Hero — the energy field
  "energy", // 02 Trust
  "connections", // 03 Ecosystem
  "connections", // 04 Programs — intelligent connections
  "topographic", // 05 Bento
  "topographic", // 06 Journey
  "optical", // 07 Fireblaze Learn
  "editorial", // 08 Placements
  "energy", // 09 Campus X
  "optical", // 10 Events — optical surface response
  "editorial", // 11 Partners
  "topographic", // 12 Self paced
  "editorial", // 13 Stories
  "energy", // 14 FAQ
  "signal", // 15 Final Earth — global signal response
];

/** Inner-page defaults, matched on the route. */
const ROUTE_MODES: [RegExp, FieldMode][] = [
  [/^\/(programs|self-paced)/, "connections"],
  [/^\/about/, "topographic"],
  [/^\/events/, "optical"],
  [/^\/(placements|community)/, "editorial"],
  [/^\/(contact|fireblaze-learn|campusx)/, "optical"],
];

/** A section may override its mode declaratively with `data-field`. */
function resolveMode(section: number, el: HTMLElement | null): FieldMode {
  const explicit = el?.dataset.field as FieldMode | undefined;
  if (explicit) return explicit;
  const path = window.location.pathname;
  if (path === "/" || path === "") return HOMEPAGE_MODES[section] ?? "energy";
  for (const [re, mode] of ROUTE_MODES) if (re.test(path)) return mode;
  return "energy";
}

/**
 * The signature reactive energy field, mounted once for the whole site.
 *
 * A single transparent Canvas 2D layer between the planet (z-1) and the content
 * (z-10). The native cursor is untouched — the field is the environment
 * answering movement, not a graphic standing in for the pointer. It is
 * decorative and `pointer-events: none`, so it can never intercept a click.
 *
 * Desktop only: touch devices and reduced-motion visitors get the quiet static
 * field the engine paints once, with no pointer tracking at all.
 */
export default function EnergyField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const rank = qualityRank(detectQuality());

    const field = createEnergyField(canvas, {
      reduced: reduced || coarse,
      density: rank >= 3 ? 1 : rank === 2 ? 0.72 : 0.5,
    });
    if (!field) return;

    if (reduced || coarse) return () => field.destroy();

    let current: FieldMode | null = null;
    const sync = () => {
      const { section } = sceneStore.get();
      const els = document.querySelectorAll<HTMLElement>("[data-section]");
      const mode = resolveMode(section, els[section] ?? null);
      if (mode !== current) {
        current = mode;
        field.setMode(mode);
      }
    };

    sync();
    const unsub = sceneStore.subscribe(sync);

    return () => {
      unsub();
      field.destroy();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="energy-field" />;
}
