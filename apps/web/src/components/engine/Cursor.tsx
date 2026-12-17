"use client";

import { useEffect, useRef } from "react";

/**
 * The Fireblaze cursor.
 *
 * A small, perfectly circular precision cursor that follows the pointer exactly
 * — aiming stays truthful — trailed by a delicate halo that eases toward it on
 * a spring, so motion reads as warm brand light rather than a hard outline.
 *
 * The halo is soft light, never a ring: it stays circular in every state,
 * growing gently over interactive elements and drawing back over body copy, so
 * the cursor is legible as a state indicator without ever deforming into the
 * awkward oval it used to collapse into. It is never mounted on touch devices
 * or under reduced motion, where the native cursor is left alone.
 */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const dot = dotRef.current;
    const halo = haloRef.current;
    if (!dot || !halo) return;

    const root = document.documentElement;
    root.classList.add("fb-cursor");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let hx = x;
    let hy = y;
    let visible = false;
    let mode = "default";

    const setMode = (next: string) => {
      if (next === mode) return;
      mode = next;
      halo.dataset.mode = next;
      dot.dataset.mode = next;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (!visible) {
        visible = true;
        halo.style.opacity = "1";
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
      halo.dataset.down = "1";
      dot.dataset.down = "1";
    };
    const onUp = () => {
      delete halo.dataset.down;
      delete dot.dataset.down;
    };
    const onLeave = () => {
      visible = false;
      halo.style.opacity = "0";
      dot.style.opacity = "0";
    };

    let raf = 0;
    const loop = () => {
      // The dot is the pointer. The halo eases toward it, which is the only
      // place the spring lives — no per-frame work beyond two transforms.
      hx += (x - hx) * 0.2;
      hy += (y - hy) * 0.2;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      halo.style.transform = `translate3d(${hx}px, ${hy}px, 0) translate(-50%, -50%)`;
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
      <div ref={haloRef} className="fb-cursor-halo" aria-hidden />
      <div ref={dotRef} className="fb-cursor-dot" aria-hidden />
    </>
  );
}
