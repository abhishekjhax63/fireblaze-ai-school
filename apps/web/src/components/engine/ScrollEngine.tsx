"use client";

import { useEffect } from "react";
import {
  detectQuality,
  isCoarsePointer,
  pointer,
  sceneStore,
  scroll,
} from "@/lib/scene-store";

/**
 * Single engine mounted once in the root layout. It is responsible for every
 * scroll-derived signal and every enter-viewport reveal, so no individual
 * section needs its own observer.
 */
export default function ScrollEngine() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    sceneStore.set({
      reduced: mq.matches,
      quality: detectQuality(),
    });
    const onMq = () => sceneStore.set({ reduced: mq.matches });
    mq.addEventListener("change", onMq);

    /* -------------------------------------------------- scroll + velocity */
    let lastY = window.scrollY;
    let lastT = performance.now();
    let smooth = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll.y = y;
      scroll.progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

      const now = performance.now();
      const dt = Math.max(8, now - lastT);
      const inst = (y - lastY) / dt; // px per ms
      smooth += (inst - smooth) * 0.2;
      scroll.velocity = Math.max(-1, Math.min(1, smooth * 0.6));
      lastY = y;
      lastT = now;
    };

    /* ---------------------------------------------------------- pointer
       The pointer channel feeds exactly two things, both of them desktop
       affordances: the optical reflection that sweeps the planet's limb, and
       the few tenths of a degree of camera parallax it adds. A finger cannot
       drive either. What a finger *does* do is fire `pointermove` for every
       pixel of every scroll gesture, and each of those events currently costs a
       layout read, a normalisation and an object write — hundreds of times per
       swipe, competing with the scroll itself for the main thread. So on
       touch-first hardware the channel is left at rest: no listener is
       registered, and the globe reads a pointer that is simply parked. */
    const coarse = isCoarsePointer();
    let pointerAt = performance.now();
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(1, now - pointerAt);
      pointerAt = now;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      // Travel speed in normalized screen units per second, squashed into
      // 0..1. The globe reads it as the energy for the optical reflection on
      // its limb, so the light travels with the pointer and settles when it
      // stops.
      const travel =
        (Math.hypot(nx - pointer.x, ny - pointer.y) * 1000) / dt / 8;
      pointer.speed = Math.min(1, Math.max(pointer.speed, travel));
      pointer.x = nx;
      pointer.y = ny;
    };

    /* ---------------------------------------- velocity decay rAF (shared) */
    let raf = 0;
    let prev = performance.now();
    let frames = 0;
    // The floating corner controls yield while the reader is moving: the flag
    // is written once per state change (never per frame), and the CSS fades the
    // docks out so they can never sit on top of a photograph mid-scroll.
    let moving = false;
    const setMoving = (next: boolean) => {
      if (next === moving) return;
      moving = next;
      document.documentElement.setAttribute("data-scrolling", next ? "true" : "false");
    };
    const decay = (now: number) => {
      const dt = Math.min(64, now - prev);
      prev = now;
      // frame-rate independent decay toward rest
      const k = Math.pow(0.0025, dt / 1000);
      smooth *= k;
      scroll.velocity = Math.max(-1, Math.min(1, smooth * 0.6));
      setMoving(Math.abs(scroll.velocity) > 0.02);
      // Pointer energy settles a little faster than the scroll, so the limb
      // reflection reads as an immediate response rather than a lingering glow.
      // Nothing is ever written on touch, so nothing has to decay there.
      if (!coarse) {
        pointer.speed *= Math.pow(0.0004, dt / 1000);
        if (pointer.speed < 0.001) pointer.speed = 0;
      }
      // Refresh the cached spans roughly twice a second so the camera stays
      // locked to the sections as their measured heights settle.
      if (++frames % 30 === 0) measureSpans();
      raf = requestAnimationFrame(decay);
    };
    raf = requestAnimationFrame(decay);

    /* -------------------------------------------------- section tracking */
    let sectionEls: HTMLElement[] = [];

    /** Re-measure document spans. Cheap (one rect per section), so it can run
     *  on a slow cadence to absorb late layout shifts — web fonts, lazy
     *  images and the intro overlay all change section heights after mount. */
    const measureSpans = () => {
      if (!sectionEls.length) return;
      const sy = window.scrollY;
      scroll.spans = sectionEls.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + sy, height: r.height };
      });
    };

    const collectSections = () => {
      sectionEls = Array.from(
        document.querySelectorAll<HTMLElement>("[data-section]"),
      );
      measureSpans();
      sceneStore.set({ total: sectionEls.length || 1 });
    };

    const sectionIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const index = sectionEls.indexOf(el);
          if (index < 0) continue;
          const phase = Number(el.dataset.phase ?? 0);
          sceneStore.set({ section: index, phase });
        }
      },
      // A thin band through the middle of the viewport decides the active section.
      { rootMargin: "-48% 0px -48% 0px", threshold: 0 },
    );

    const observeSections = () => {
      sectionIO.disconnect();
      sectionEls.forEach((el) => sectionIO.observe(el));
    };

    /* -------------------------------------------------- reveal on scroll */
    const revealIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).classList.add("is-in");
            revealIO.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    const observeReveals = () => {
      document
        .querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")
        .forEach((el) => revealIO.observe(el));
    };

    /* ------------------------------------- rescan when the DOM changes */
    let rescanQueued = false;
    const rescan = () => {
      if (rescanQueued) return;
      rescanQueued = true;
      requestAnimationFrame(() => {
        rescanQueued = false;
        collectSections();
        observeSections();
        observeReveals();
      });
    };

    const mo = new MutationObserver(rescan);
    mo.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("scroll", onScroll, { passive: true });
    if (!coarse) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerMove, { passive: true });
    }
    window.addEventListener("resize", rescan);

    onScroll();
    rescan();

    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", onMq);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      window.removeEventListener("resize", rescan);
      sectionIO.disconnect();
      revealIO.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
