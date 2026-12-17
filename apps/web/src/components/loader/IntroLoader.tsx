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
 * Hard ceiling on the whole sequence. If anything stalls — a slow GSAP tick, a
 * dropped frame budget, a backgrounded tab — the loader still leaves. The site
 * can never remain permanently stuck behind it.
 */
const SAFE_MS = 3200;

/** Decorative sequence length, used by the progress readout and nothing else. */
const SEQ_SECONDS = 1.38;

type Status = "idle" | "playing" | "done";

/**
 * FIREBLAZE — PRECISION IGNITION.
 *
 * A deliberately light, logo-only loading experience: no WebGL canvas, no
 * particle engine, no loader-specific assets, no artificial waiting. One inline
 * SVG of the original Fireblaze mark (never a typed letter), a handful of
 * GSAP/CSS transform + opacity + clip-path tweens, and a real timeout and error
 * fallback. The decorative sequence is ~1.38s; the loader releases the document
 * the moment the mark begins its flight to the header, and it can never stay in
 * front of the site.
 *
 *   Phase A · Precision Reveal      the orange logo surface arrives through an optical mask
 *   Phase B · Geometric Assembly    the five original white segments spring into place
 *   Phase C · Signature Reflection  a thin diagonal reflection crosses the mark + perimeter pulse
 *   Phase D · Seamless Transition   the mark flies to the header and the ivory field retracts
 *
 * Skipped entirely for reduced motion (the pre-paint script never adds
 * `fb-intro`), skipped on repeat visits, escapable at any moment, and slotting
 * into the same `--env-*`/glass design system as the rest of the site.
 */
export default function IntroLoader() {
  const [status, setStatus] = useState<Status>("idle");
  const doneRef = useRef(false);
  const assetReadiness = useRef(0);

  const overlay = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const chrome = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const pulse = useRef<HTMLSpanElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const segs = useRef<(SVGRectElement | null)[]>([]);

  const complete = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(FLAG, "1");
    } catch {
      /* private mode — the intro simply replays next visit */
    }
    document.documentElement.classList.remove("fb-intro");
    sceneStore.set({ ignited: true });
    setStatus("done");
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    // The pre-paint script only adds this class when the intro should play.
    if (!root.classList.contains("fb-intro")) {
      setStatus("done");
      return;
    }

    setStatus("playing");
    window.scrollTo(0, 0);

    // Decorative Earth assets load progressively *after* the interface is
    // usable: the promise is never awaited, it only reports readiness for the
    // progress readout. A rejected/missing map resolves with a fallback, so it
    // can never block or break the sequence.
    loadGlobeTextures(detectQuality(), (p) => {
      assetReadiness.current = p;
    });

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    const mark = tile.current;
    const seg = segs.current.filter(Boolean) as SVGRectElement[];

    // Deterministic entry vectors, one per segment, so the assembly reads as a
    // choreographed build rather than a random scatter.
    const ENTRY = [
      { x: -34, y: -170, r: -42 },
      { x: -168, y: -26, r: 36 },
      { x: 170, y: -12, r: -28 },
      { x: -156, y: 44, r: 40 },
      { x: 128, y: 150, r: -34 },
    ];

    /* Phase A — Precision Reveal. The orange brand surface arrives through a
       smooth optical mask rather than appearing, so the mark is *lit into*
       existence. */
    tl.fromTo(
      mark,
      { scale: 0.8, opacity: 0, clipPath: "inset(0% 0% 100% 0%)" },
      {
        scale: 1,
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.32,
        ease: "power2.out",
      },
      0,
    );

    /* Phase B — Geometric Assembly. The five original white rectangles spring
       in from depth, on a controlled stagger, and lock together. */
    tl.fromTo(
      seg,
      {
        x: (i: number) => ENTRY[i]?.x ?? 0,
        y: (i: number) => ENTRY[i]?.y ?? 0,
        rotation: (i: number) => ENTRY[i]?.r ?? 0,
        opacity: 0,
        scale: 0.82,
        transformOrigin: "50% 50%",
      },
      {
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        scale: 1,
        duration: 0.4,
        ease: "back.out(1.6)",
        stagger: 0.04,
      },
      0.16,
    );

    /* Phase C — Signature Reflection. A synchronized compression, a precision
       orange perimeter pulse, and one thin diagonal reflection travelling
       across the completed mark. */
    tl.to(mark, { scale: 0.965, duration: 0.09, ease: "power2.inOut" }, 0.62)
      .to(mark, { scale: 1, duration: 0.13, ease: "back.out(2)" }, 0.71)
      .fromTo(
        pulse.current,
        { scale: 0.72, opacity: 0.7 },
        { scale: 1.55, opacity: 0, duration: 0.48, ease: "power2.out" },
        0.64,
      )
      .fromTo(
        sweep.current,
        { xPercent: -140 },
        { xPercent: 240, duration: 0.48, ease: "power2.inOut" },
        0.66,
      );

    /* Phase D — Seamless Transition. The mark flies toward its permanent
       top-left position while the ivory field retracts, so the site opens from
       the top down and the hero arrives naturally. Removing `fb-intro` here is
       what releases the hero's `[data-enter]` entrance. */
    tl.to(
      stage.current,
      {
        scale: 0.34,
        x: () => -window.innerWidth / 2 + 74,
        y: () => -window.innerHeight / 2 + 66,
        duration: 0.46,
        ease: "power3.inOut",
        onStart: () => document.documentElement.classList.remove("fb-intro"),
      },
      0.86,
    )
      .to(word.current, { opacity: 0, duration: 0.2 }, 0.86)
      .to(chrome.current, { opacity: 0, duration: 0.28 }, 0.88)
      .to(
        veil.current,
        { clipPath: "inset(100% 0% 0% 0%)", duration: 0.5, ease: "power3.inOut" },
        0.88,
      )
      .to(stage.current, { opacity: 0, duration: 0.24, ease: "power2.in" }, 1.1);

    tl.eventCallback("onComplete", complete);

    // Progress readout — written straight to the DOM (no React re-render per
    // frame). It reports the greater of "how far the sequence is" and "how much
    // real content has arrived", so it is honest and never gates anything.
    let raf = 0;
    const started = performance.now();
    const loop = () => {
      if (doneRef.current) {
        raf = 0;
        return;
      }
      const el = bar.current;
      if (el) {
        const seq = Math.min(1, (performance.now() - started) / (SEQ_SECONDS * 1000));
        const p = Math.min(1, Math.max(seq, assetReadiness.current));
        el.style.transform = `scaleX(${p})`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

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
      cancelAnimationFrame(raf);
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
      data-loader="precision-ignition"
      className={cn(
        "fixed inset-0 z-[100] overflow-hidden",
        // Idle is the server-rendered state. If the bundle never hydrates, the
        // overlay stays transparent *and* stops intercepting clicks, so a
        // visitor can always reach the site behind it.
        status === "idle" && "pointer-events-none",
      )}
      style={{ opacity: status === "idle" ? 0 : 1 }}
      role="dialog"
      aria-modal={status !== "idle"}
      aria-label="Loading Fireblaze AI School"
    >
      {/* The ivory field. It retracts in Phase D rather than fading, so the site
          is revealed from the top down — a curtain lifting, not a dissolve. */}
      <div
        ref={veil}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(46% 40% at 16% 10%, rgba(255,214,180,0.5), transparent 62%), radial-gradient(120% 120% at 50% 120%, #fff2e4 0%, #fff8ef 60%, #fff8ef 100%)",
        }}
        aria-hidden
      />

      <div className="absolute inset-0 grid place-items-center">
        <div ref={stage} className="relative grid place-items-center will-change-transform">
          {/* The orange brand tile — the surface the segments assemble onto. */}
          <div
            ref={tile}
            className="relative grid h-[132px] w-[132px] place-items-center overflow-hidden rounded-[28%] bg-fire text-white opacity-0 shadow-[0_30px_70px_-30px_rgba(217,46,25,0.85),inset_0_1px_0_0_rgba(255,255,255,0.4)] will-change-transform sm:h-[156px] sm:w-[156px]"
          >
            {/* precision orange pulse ring */}
            <span
              ref={pulse}
              className="pointer-events-none absolute inset-[-12%] rounded-[30%] border-2 border-[#ffb27a] opacity-0"
            />
            {/* diagonal reflection */}
            <div
              ref={sweep}
              className="pointer-events-none absolute inset-y-[-40%] left-0 w-[42%] rotate-[18deg]"
              style={{
                background:
                  "linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent)",
              }}
              aria-hidden
            />
            <svg
              viewBox={`0 0 ${LOGO_BOX} ${LOGO_BOX}`}
              className="h-[62%] w-[62%]"
              role="img"
              aria-label="Fireblaze"
              fill="currentColor"
            >
              {F_SEGMENTS.map((s, i) => (
                <rect
                  key={i}
                  ref={(el) => {
                    segs.current[i] = el;
                  }}
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
              ))}
            </svg>
          </div>

          {/* Brand signature — a clean typographic mask reveal. */}
          <div className="mt-7 overflow-hidden">
            <span
              ref={word}
              className="block text-[11px] font-semibold uppercase tracking-[0.42em] text-[#3a1a0c] opacity-0"
            >
              Fireblaze
              <span className="ml-2 font-mono text-[9px] tracking-[0.3em] text-[rgba(58,26,12,0.55)]">
                AI SCHOOL
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Skip control + progress hairline. The sequence is never a gate, so the
          escape hatch is always present. */}
      <div ref={chrome} className="pointer-events-none absolute inset-0">
        <button
          type="button"
          onClick={() => complete()}
          className="group pointer-events-auto absolute right-5 top-5 flex items-center gap-2 rounded-[10px] border border-[rgba(58,26,12,0.22)] bg-white/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#3a1a0c] backdrop-blur-md transition-colors duration-300 hover:bg-white sm:right-7 sm:top-7"
        >
          Skip
          <span className="text-[13px] leading-none transition-transform duration-300 group-hover:translate-x-0.5">
            →
          </span>
        </button>

        <div
          ref={bar}
          className="absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-[#ffd8be] to-molten"
          style={{ transform: "scaleX(0)" }}
          aria-hidden
        />
      </div>
    </div>
  );
}
