"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { F_SEGMENTS, LOGO_BOX } from "@/lib/brand";
import { detectQuality, sceneStore } from "@/lib/scene-store";
import { loadGlobeTextures } from "@/lib/globe-textures";
import { cn } from "@/lib/utils";

/** Repeat-visit flag — the sequence plays once per session, then never again. */
const FLAG = "fb.intro.v1";

/**
 * Hard ceiling on the whole transition. If a tween stalls, the tab is
 * backgrounded or a frame budget is dropped, the overlay still leaves — the
 * site can never remain stuck behind it. The decorative sequence itself is
 * ~1.05s, so this is a backstop, never the pacing.
 */
const SAFE_MS = 2600;

/** The mark's five bars, expanded to five horizontal screen masks. */
const BAND_COUNT = 5;

/** One continuous Fireblaze field — a single image sliced across the masks. */
const FIELD =
  "radial-gradient(128% 108% at 16% 0%, #ff9c55 0%, #ff7a29 26%, #ff531d 58%, #e8380f 86%, #d92e0c 100%)";

type Status = "idle" | "playing" | "done";

/**
 * FIREBLAZE — BEYOND THE FRAME.
 *
 * The signature brand transition. It is built entirely from the original mark's
 * rectilinear geometry rather than any generic loader motif: the logo's five
 * bars are expanded into five horizontal screen masks that together form one
 * continuous Fireblaze orange surface, the white mark is *lit in* through a
 * precision directional mask, then the masks retract in coordinated horizontal
 * regions to open the actual homepage — Earth, headline and navigation arriving
 * as one continuous composition.
 *
 *   Phase 1 · Orange Ignition     (0 → 180ms)   the white mark reveals directionally
 *   Phase 2 · Geometric Expansion  (180 → 460ms) the geometry opens out into the surface
 *   Phase 3 · Cinematic Portal     (450 → 990ms) the masks retract, opening the site
 *   Phase 4 · Brand Continuity     (860 → 1060ms) the overlay hands over and dissolves
 *
 * Deliberately light: inline SVG, CSS clip-path and transforms, a short GSAP
 * timeline, one DOM overlay. No WebGL, no canvas, no particles, no full-screen
 * blur, no percentage counter, and no waiting on Earth textures or
 * below-the-fold media — those stream in behind an already-usable interface.
 * Skipped entirely for reduced motion and repeat visits, escapable at any
 * moment, and never a gate.
 */
export default function IntroLoader() {
  const [status, setStatus] = useState<Status>("idle");
  const doneRef = useRef(false);

  const overlay = useRef<HTMLDivElement>(null);
  const mark = useRef<SVGSVGElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const bands = useRef<(HTMLSpanElement | null)[]>([]);
  const sweeps = useRef<(HTMLSpanElement | null)[]>([]);

  const complete = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(FLAG, "1");
    } catch {
      /* private mode — the transition simply replays next visit */
    }
    document.documentElement.classList.remove("fb-intro");
    sceneStore.set({ ignited: true });
    setStatus("done");
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    // The pre-paint script only adds this class when the transition should play.
    if (!root.classList.contains("fb-intro")) {
      setStatus("done");
      return;
    }

    setStatus("playing");
    window.scrollTo(0, 0);

    // The Earth streams in behind the interface. The promise is never awaited —
    // it can neither block nor break the transition.
    loadGlobeTextures(detectQuality(), () => {});

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    const bandEls = bands.current.filter(Boolean) as HTMLSpanElement[];
    const sweepEls = sweeps.current.filter(Boolean) as HTMLSpanElement[];

    /* Phase 1 — Orange Ignition. A clean Fireblaze orange surface, and the
       original white mark lit in through a precision directional mask. Sharp
       and confident — the mark is revealed, never assembled from fragments. */
    tl.fromTo(
      mark.current,
      { clipPath: "inset(0% 100% 0% 0%)", opacity: 0 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        opacity: 1,
        duration: 0.3,
        ease: "power2.out",
      },
      0.02,
    );

    /* Phase 2 — Geometric Expansion. The mark's rectilinear geometry opens
       outward and dissolves into the surface, while a coordinated optical
       sweep crosses the five horizontal masks — the identity opening the
       website rather than a logo spinning in place. */
    tl.to(
      mark.current,
      { scale: 1.3, opacity: 0, duration: 0.32, ease: "power2.in" },
      0.16,
    ).to(word.current, { opacity: 0, y: -6, duration: 0.24 }, 0.16);

    sweepEls.forEach((el, i) => {
      tl.fromTo(
        el,
        { xPercent: -130 },
        { xPercent: 130, duration: 0.44, ease: "power2.inOut" },
        0.16 + i * 0.028,
      );
    });

    /* Phase 3 — Cinematic Portal. The masks retract in coordinated horizontal
       regions (alternating origins, small stagger), revealing the real
       homepage beneath. Removing `fb-intro` here releases the hero's entrance
       so the site arrives *through* the portal as one composition. */
    tl.to(
      bandEls,
      {
        scaleY: 0,
        duration: 0.42,
        ease: "power3.inOut",
        stagger: { each: 0.04, from: "start" },
        onStart: () => root.classList.remove("fb-intro"),
      },
      0.4,
    );

    /* Phase 4 — Brand Continuity. The overlay hands over and dissolves; the
       permanent top-left logo, headline and controls are simply already in
       place beneath it, so nothing jumps. */
    tl.to(overlay.current, { opacity: 0, duration: 0.2, ease: "power2.in" }, 0.86);

    tl.eventCallback("onComplete", complete);

    // Safety net — leave no matter what.
    const safe = window.setTimeout(complete, SAFE_MS);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        tl.progress(1);
        complete();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(safe);
      window.removeEventListener("keydown", onKey);
      tl.kill();
    };
  }, [complete]);

  useEffect(() => {
    if (status === "done") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [status]);

  if (status === "done") return null;

  return (
    <div
      ref={overlay}
      data-loader="beyond-the-frame"
      className={cn(
        "fixed inset-0 z-[100] overflow-hidden",
        // Idle is the server-rendered state. If the bundle never hydrates the
        // overlay stays transparent *and* stops intercepting clicks, so the
        // site is always reachable behind it.
        status === "idle" && "pointer-events-none",
      )}
      style={{ opacity: status === "idle" ? 0 : 1 }}
      role="dialog"
      aria-modal={status !== "idle"}
      aria-label="Loading Fireblaze AI School"
    >
      {/* The five horizontal masks. A single field image is sliced across them
          (background-size 100% 500%, stepped position), so together they read
          as one continuous Fireblaze orange plane until the masks retract. */}
      <div className="absolute inset-0" aria-hidden>
        {Array.from({ length: BAND_COUNT }).map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              bands.current[i] = el;
            }}
            className="absolute left-0 w-full overflow-hidden will-change-transform"
            style={{
              top: `${(i * 100) / BAND_COUNT}%`,
              height: `${100 / BAND_COUNT}%`,
              transformOrigin: i % 2 === 0 ? "top" : "bottom",
              backgroundImage: FIELD,
              backgroundSize: "100% 500%",
              backgroundPosition: `0% ${i * 25}%`,
            }}
          >
            {/* A precision scan line crossing each mask — a thin travelling
                highlight rather than a block of light, so the surface reads as
                one instrument panel being calibrated instead of a stack of
                translucent rectangles sliding over each other. */}
            <span
              ref={(el) => {
                sweeps.current[i] = el;
              }}
              className="absolute left-0 h-[2px] w-[42%] will-change-transform"
              style={{
                top: `calc(${50 + (i % 2 === 0 ? -14 : 14)}% - 1px)`,
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.95) 52%, transparent)",
              }}
            />
          </span>
        ))}
      </div>

      {/* The original mark — exact geometry, exact orange brand surface behind
          it. Revealed directionally, then expanded into the masks above. */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="relative grid place-items-center">
          <svg
            ref={mark}
            viewBox={`0 0 ${LOGO_BOX} ${LOGO_BOX}`}
            className="h-[104px] w-[104px] opacity-0 will-change-transform sm:h-[124px] sm:w-[124px]"
            role="img"
            aria-label="Fireblaze"
            fill="#FFF5EE"
          >
            {F_SEGMENTS.map((s, i) => (
              <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} />
            ))}
          </svg>
          <span
            ref={word}
            className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.46em] text-[#fff5ee]/90 opacity-0"
          >
            Fireblaze AI School
          </span>
        </div>
      </div>

      {/* Skip — the transition is never a gate, so the escape hatch is always
          present alongside Escape. */}
      <button
        type="button"
        onClick={complete}
        className="group absolute bottom-5 right-5 flex items-center gap-2 rounded-[10px] border border-white/25 bg-white/10 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-white/90 backdrop-blur-md transition-colors duration-300 hover:bg-white/20 sm:bottom-7 sm:right-7"
      >
        Skip
        <span className="text-[13px] leading-none transition-transform duration-300 group-hover:translate-x-0.5">
          →
        </span>
      </button>
    </div>
  );
}
