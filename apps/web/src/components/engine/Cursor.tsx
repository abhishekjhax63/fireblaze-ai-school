"use client";

import { useEffect, useRef } from "react";

/**
 * The Fireblaze cursor.
 *
 * Two elements on one spring: an exact-following precision dot and a lagging
 * ring that trails it. The dot is the pointer — it never lags, so aiming stays
 * truthful — while the ring carries the motion, easing toward the dot with a
 * spring so fast movement reads as weight rather than a jump.
 *
 * The ring also reads context: it swells and takes on the brand accent over
 * anything interactive, and collapses into a thin caret over body copy, so the
 * cursor is legible as a state indicator rather than just decoration. It is
 * never mounted on touch devices or under reduced motion, where the native
 * cursor is left alone.
 */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const root = document.documentElement;
    root.classList.add("fb-cursor");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let visible = false;
    let mode = "default";

    const setMode = (next: string) => {
      if (next === mode) return;
      mode = next;
      ring.dataset.mode = next;
      dot.dataset.mode = next;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (!visible) {
        visible = true;
        ring.style.opacity = "1";
        dot.style.opacity = "1";
      }
      const target = event.target as Element | null;
      if (target?.closest?.("a, button, [role='button'], input, select, textarea, summary, [data-cursor]")) {
        setMode("hover");
      } else if (target?.closest?.("p, h1, h2, h3, h4, h5, h6, li, label, blockquote, figcaption, dt, dd, td, th, pre, code")) {
        setMode("text");
      } else {
        setMode("default");
      }
    };

    const onDown = () => {
      ring.dataset.down = "1";
      dot.dataset.down = "1";
    };
    const onUp = () => {
      delete ring.dataset.down;
      delete dot.dataset.down;
    };
    const onLeave = () => {
      visible = false;
      ring.style.opacity = "0";
      dot.style.opacity = "0";
    };

    let raf = 0;
    const loop = () => {
      // The dot is the pointer. The ring eases toward it, which is the only
      // place the spring lives — no per-frame work beyond two transforms.
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("fb-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="fb-cursor-ring" aria-hidden />
      <div ref={dotRef} className="fb-cursor-dot" aria-hidden />
    </>
  );
}
