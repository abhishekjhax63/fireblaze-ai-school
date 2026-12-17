"use client";

import { useEffect } from "react";
import { isCoarsePointer } from "@/lib/scene-store";

/**
 * SOLAR TOUCH — the site's single passive pointer response.
 *
 * One implied light source. As the pointer moves, the optical surfaces nearest
 * to it catch a warm reflection and their bevels light directionally — the way
 * light behaves on a physical surface. Nothing is painted under the cursor
 * itself: no trail, no glow, no blob, no canvas. Over ordinary text the effect
 * is therefore invisible, and the native cursor is never touched.
 *
 * Mechanically it is the cheapest thing that can work. It renders no element of
 * its own. The pointer's position *inside the hovered surface* is written to
 * that element as two custom properties, and the surfaces already know what to
 * do with them:
 *
 *   --mx / --my     the specular origin, as a percentage inside the surface
 *   --mxn / --myn   the same point normalised to -1..1, for the 3D card tilt
 *
 * That is why every glass panel, plate and photo frame responds identically
 * while none of them owns a listener. The layout read is coalesced to one per
 * frame, so a quick sweep across a dense grid can never queue up work.
 *
 * Buttons are deliberately not in the list: the button component already reads
 * the pointer for its own magnetic pull and press feedback, so it writes these
 * same properties itself. One writer per surface, no duplicated reads.
 *
 * Desktop only — on touch-first hardware there is no hover state to feed, so
 * the listener is never attached and no layout read ever happens.
 */

/** Surfaces that catch the light without needing their own pointer handling. */
const SURFACE = ".glass, .glass-deep, .glass-soft, .brand-glass, .photo-frame";

export default function SolarTouch() {
  useEffect(() => {
    if (isCoarsePointer()) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let current: HTMLElement | null = null;
    let pending: PointerEvent | null = null;
    let raf = 0;

    const paint = () => {
      raf = 0;
      const event = pending;
      pending = null;
      if (!event) return;

      const el = (event.target as Element | null)?.closest?.(
        SURFACE,
      ) as HTMLElement | null;

      // Leaving a surface resets its tilt to rest, so a card never stays
      // frozen mid-lean once the pointer has moved on.
      if (el !== current) {
        if (current) {
          current.style.setProperty("--mxn", "0");
          current.style.setProperty("--myn", "0");
        }
        current = el;
      }
      if (!el) return;

      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;

      const x = (event.clientX - r.left) / r.width;
      const y = (event.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`);
      el.style.setProperty("--my", `${(y * 100).toFixed(2)}%`);
      el.style.setProperty("--mxn", (x * 2 - 1).toFixed(3));
      el.style.setProperty("--myn", (y * 2 - 1).toFixed(3));
    };

    const onMove = (event: PointerEvent) => {
      pending = event;
      if (!raf) raf = requestAnimationFrame(paint);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
