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
 * Hard ceiling on the whole transition. The decorative sequence is ~880ms, so
 * this is a backstop that only ever fires if a tween stalls or the tab is
 * backgrounded mid-sequence — never the pacing.
 */
const SAFE_MS = 1800;

/** The mark's five rows, expanded to five full-height horizontal regions. */
const BAND_COUNT = 5;

/**
 * The brand surface. One flat, saturated Fireblaze orange, used at every scale:
 * the small logo tile, the full-bleed plane it grows into, and the five regions
 * that plane opens along. Because it is a single solid colour the hand-over
 * between those three states is invisible — there is nothing to mismatch.
 */
const SURFACE = "#ff5a1f";

/** The warm ivory the sequence opens on. Matches the pre-paint background. */
const IVORY = "#fdf7f0";

type Status = "idle" | "playing" | "done";

/**
 * FIREBLAZE — FIRST LIGHT.
 *
 * The signature loading experience. It is deliberately the shortest thing on
 * the page and the least complicated: a warm ivory field, the original mark
 * arriving at rest, one controlled reflection travelling across its five white
 * segments, and then the mark's own orange surface expanding into a full-bleed
 * plane that opens along its five rows to hand over to the site.
 *
 *   Phase 1 · First Light    (0 → 180ms)    the mark arrives, sharp and at rest
 *   Phase 2 · Reflection     (160 → 460ms)  a narrow light band crosses the segments
 *   Phase 3 · Expansion      (430 → 660ms)  the orange surface grows to full bleed
 *   Phase 4 · The Opening    (640 → 840ms)  the plane opens along the mark's five rows
 *   Phase 5 · Hand-over      (830 → 880ms)  the overlay dissolves onto the live page
 *
 * Nothing here is a gate. No WebGL, no canvas, no particles, no rotating logo,
 * no assembled fragments, no percentage counter, no animated blur, and no wait
 * on Earth textures or below-the-fold media — they stream in behind an interface
 * that is already usable. The whole thing is one DOM layer, an inline SVG and a
 * short GSAP timeline, so it cannot outlive the page it is covering: the overlay
 * is transparent and click-through until the timeline actually starts, has a
 * hard 1.8s ceiling, and yields to Escape or the skip control at any moment.
 * Reduced motion and repeat visits skip it entirely; a failure anywhere in the
 * decorative timeline still leaves the site open and usable.
 */
export default function IntroLoader() {
  const [status, setStatus] = useState<Status>("idle");
  const doneRef = useRef(false);

  const overlay = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const mark = useRef<SVGGElement>(null);
  const sheen = useRef<SVGGElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const bands = useRef<(HTMLSpanElement | null)[]>([]);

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

    // The pre-paint script only adds this class when the sequence should play.
    if (!root.classList.contains("fb-intro")) {
      setStatus("done");
      return;
    }

    setStatus("playing");
    window.scrollTo(0, 0);

    // The Earth streams in behind the interface. The promise is never awaited —
    // it can neither block nor delay the transition.
    loadGlobeTextures(detectQuality(), () => {});

    const bandEls = bands.current.filter(Boolean) as HTMLSpanElement[];
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    /* Phase 1 · First Light. The mark is simply there, at rest — arrived, not
       assembled. A touch of scale keeps it from feeling pasted on. */
    tl.fromTo(
      tile.current,
      { opacity: 0, scale: 0.94 },
      { opacity: 1, scale: 1, duration: 0.22, ease: "power2.out" },
      0,
    )
      .fromTo(
        word.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.22 },
        0.06,
      )

      /* Phase 2 · Reflection. A single narrow band of light crosses the five
         white segments, left to right, in one unhurried pass. It is the only
         ornament in the whole sequence. */
      .fromTo(
        sheen.current,
        { attr: { transform: `translate(${-SHEEN_W} 0)` } },
        {
          attr: { transform: `translate(${LOGO_BOX + 8} 0)` },
          duration: 0.3,
          ease: "power2.inOut",
        },
        0.16,
      )

      /* Phase 3 · Expansion. The wordmark and the mark step out of the way as
         the orange surface behind them grows past the edges of the viewport.
         `fb-intro` is released half way through so the hero's own entrance runs
         *into* the opening rather than waiting behind it. */
      .to(word.current, { opacity: 0, y: -6, duration: 0.14 }, 0.43)
      .to([mark.current, sheen.current], { opacity: 0, duration: 0.1 }, 0.44)
      .to(
        tile.current,
        {
          scale: COVER_SCALE,
          duration: 0.23,
          ease: "power2.in",
          onStart: () => root.classList.remove("fb-intro"),
        },
        0.43,
      )

      /* Phase 4 · The Opening. Three states of the same solid orange change
         place on one frame: the ivory field and the grown tile leave, and the
         five regions that make the plane arrive already covering the viewport.
         They then travel out horizontally — alternating sides, small stagger —
         which is the mark's own row structure doing the opening. */
      .set(bandEls, { opacity: 1 }, 0.64)
      .set([field.current, tile.current], { opacity: 0 }, 0.64)
      .to(
        bandEls,
        {
          xPercent: (i) => (i % 2 === 0 ? -101 : 101),
          duration: 0.2,
          ease: "power3.inOut",
          stagger: 0.022,
        },
        0.65,
      )

      /* Phase 5 · Hand-over. Nothing jumps: by now the real page has been
         sitting underneath, already arrived. */
      .to(overlay.current, { opacity: 0, duration: 0.08 }, 0.84);

    tl.eventCallback("onComplete", complete);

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
      data-loader="first-light"
      className={cn(
        "fixed inset-0 z-[100] overflow-hidden",
        // Idle is the server-rendered state. If the bundle never hydrates, the
        // overlay stays transparent *and* stops intercepting clicks, so the
        // site is always reachable behind it.
        status === "idle" && "pointer-events-none",
      )}
      style={{ opacity: status === "idle" ? 0 : 1 }}
      role="dialog"
      aria-modal={status !== "idle"}
      aria-label="Loading Fireblaze AI School"
    >
      {/* Phase 4's plane. Five full-height regions that read as one continuous
          orange surface — the mark's five rows, scaled to the viewport. */}
      <div className="absolute inset-0" aria-hidden>
        {Array.from({ length: BAND_COUNT }).map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              bands.current[i] = el;
            }}
            className="absolute left-0 w-full opacity-0 will-change-transform"
            style={{
              top: `${(i * 100) / BAND_COUNT}%`,
              height: `${100 / BAND_COUNT}%`,
              background: SURFACE,
            }}
          />
        ))}
      </div>

      {/* The warm ivory field the sequence opens on. It leaves together with
          the grown tile, at the instant the orange plane covers the viewport. */}
      <div
        ref={field}
        data-first-light-field
        className="absolute inset-0"
        style={{ background: IVORY }}
        aria-hidden
      />

      {/* The original mark on its own brand surface. Exact geometry from
          lib/brand.ts — never redrawn, never assembled from fragments. */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div
          ref={tile}
          className="grid h-[104px] w-[104px] place-items-center rounded-[28%] opacity-0 will-change-transform sm:h-[124px] sm:w-[124px]"
          style={{ background: SURFACE, transformOrigin: "50% 50%" }}
        >
          <svg
            viewBox={`0 0 ${LOGO_BOX} ${LOGO_BOX}`}
            className="h-[62%] w-[62%]"
            role="img"
            aria-label="Fireblaze"
          >
            <g ref={mark}>
              {F_SEGMENTS.map((s, i) => (
                <rect
                  key={i}
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  fill="#FFF6EE"
                />
              ))}
            </g>
            {/* The reflection: the same five segments, painted with a narrow
                band of light and slid across the mark. Clipped to the mark by
                construction — it can only ever light the segments themselves. */}
            <g ref={sheen} opacity={0.9}>
              {F_SEGMENTS.map((s, i) => (
                <rect
                  key={i}
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  fill="url(#fb-first-light-sheen)"
                />
              ))}
            </g>
            <defs>
              <linearGradient
                id="fb-first-light-sheen"
                gradientUnits="userSpaceOnUse"
                x1={0}
                y1={0}
                x2={SHEEN_W}
                y2={0}
              >
                <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                <stop offset="42%" stopColor="#fff" stopOpacity="0.72" />
                <stop offset="58%" stopColor="#fff" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <span
          ref={word}
          className="absolute mt-[190px] block text-[9.5px] font-medium uppercase tracking-[0.46em] text-[#8a5a3c] opacity-0 sm:mt-[220px]"
        >
          Fireblaze AI School
        </span>
      </div>

      {/* Never a gate: the escape hatch sits alongside Escape. */}
      <button
        type="button"
        onClick={complete}
        className="group absolute bottom-5 right-5 flex items-center gap-2 rounded-[10px] bg-white/75 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#4a2410] ring-1 ring-black/[0.06] transition-colors duration-300 hover:bg-white/95 sm:bottom-7 sm:right-7"
      >
        Skip
        <span className="text-[13px] leading-none transition-transform duration-300 group-hover:translate-x-0.5">
          →
        </span>
      </button>
    </div>
  );
}

/** Width of the reflection band, in logo units. */
const SHEEN_W = 46;

/**
 * How far the 104/124px tile must scale to clear the viewport, whatever its
 * size. 18× covers a 1440×900 window with room to spare and still leaves the
 * growth reading as a deliberate move rather than an instant cut.
 */
const COVER_SCALE = 18;
