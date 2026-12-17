"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { F_SEGMENTS, LOGO_BOX } from "@/lib/brand";
import { detectQuality, sceneStore } from "@/lib/scene-store";
import { loadGlobeTextures } from "@/lib/globe-textures";

const FLAG = "fb.intro.v1";

/**
 * Hard ceiling on the whole sequence. If anything stalls — a slow GSAP tick, a
 * dropped frame budget, a backgrounded tab — the loader still leaves. The site
 * can never remain permanently stuck behind it.
 */
const SAFE_MS = 4200;

type Status = "idle" | "playing" | "leaving" | "done";

/**
 * FIREBLAZE — signature loading animation. "Precision Assembly".
 *
 * A deliberately light, logo-only sequence: no WebGL canvas, no particle
 * engine, no loader-specific assets. One inline SVG of the original mark, a
 * handful of CSS/GSAP transform + opacity animations, and a real timeout and
 * error fallback. Plays once per session and is bypassed entirely for reduced
 * motion (the pre-paint script simply never adds `fb-intro` in that case).
 *
 *   Phase 1 · Orange surface reveal      the brand tile emerges (~200ms)
 *   Phase 2 · Precision logo fragments   the five segments spring into place (~350ms)
 *   Phase 3 · Geometric energy lock      compression + orange pulse + sweep (~250ms)
 *   Phase 4 · Brand signature            the wordmark unmasks (~200ms)
 *   Phase 5 · Seamless reveal            mark flies to the header, page opens (~400ms)
 */
export default function IntroLoader() {
  const [status, setStatus] = useState<Status>("idle");
  const [pct, setPct] = useState(0);
  const doneRef = useRef(false);
  const assetReadiness = useRef(0);

  const overlay = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const pulse = useRef<HTMLSpanElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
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

    // Warm the globe textures in the background so the planet is ready when the
    // page opens. It drives the progress readout but never gates the sequence.
    loadGlobeTextures(detectQuality(), (p) => {
      assetReadiness.current = p;
    }).catch(() => {
      assetReadiness.current = 1;
    });

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    const mark = tile.current;
    const seg = segs.current.filter(Boolean) as SVGRectElement[];

    // Deterministic entry vectors, one per segment, so the assembly reads as a
    // choreographed build rather than random scatter.
    const ENTRY = [
      { x: -34, y: -170, r: -42 },
      { x: -168, y: -26, r: 36 },
      { x: 170, y: -12, r: -28 },
      { x: -156, y: 44, r: 40 },
      { x: 128, y: 150, r: -34 },
    ];

    // Phase 1 — the orange tile emerges through scale + opacity.
    tl.fromTo(
      mark,
      { scale: 0.72, opacity: 0, y: 18 },
      { scale: 1, opacity: 1, y: 0, duration: 0.2, ease: "power2.out" },
      0,
    );

    // Phase 2 — the five white segments spring in from depth and lock together.
    tl.fromTo(
      seg,
      {
        x: (i: number) => ENTRY[i]?.x ?? 0,
        y: (i: number) => ENTRY[i]?.y ?? 0,
        rotation: (i: number) => ENTRY[i]?.r ?? 0,
        opacity: 0,
        scale: 0.8,
        transformOrigin: "50% 50%",
      },
      {
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        scale: 1,
        duration: 0.5,
        ease: "back.out(1.7)",
        stagger: 0.05,
      },
      0.2,
    );

    // Phase 3 — synchronized compression, a precision orange pulse and a
    // diagonal reflection across the mark.
    tl.to(mark, { scale: 0.965, duration: 0.11, ease: "power2.inOut" }, 0.74)
      .to(mark, { scale: 1, duration: 0.16, ease: "back.out(2)" }, 0.85)
      .fromTo(
        pulse.current,
        { scale: 0.72, opacity: 0.7 },
        { scale: 1.55, opacity: 0, duration: 0.55, ease: "power2.out" },
        0.76,
      )
      .fromTo(
        sweep.current,
        { xPercent: -140 },
        { xPercent: 240, duration: 0.55, ease: "power2.inOut" },
        0.78,
      );

    // Phase 4 — the brand wordmark unmasks.
    tl.fromTo(
      word.current,
      { yPercent: 120, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.4, ease: "power3.out" },
      0.96,
    );

    // Phase 5 — the assembled mark flies to its permanent top-left position and
    // the loading surface opens onto the site.
    tl.to(
      stage.current,
      {
        scale: 0.34,
        x: () => -window.innerWidth / 2 + 74,
        y: () => -window.innerHeight / 2 + 66,
        duration: 0.5,
        ease: "power3.inOut",
        onStart: () => document.documentElement.classList.remove("fb-intro"),
      },
      1.18,
    )
      .to(word.current, { opacity: 0, duration: 0.22 }, 1.18)
      .to(
        overlay.current,
        { opacity: 0, duration: 0.42, ease: "power2.inOut" },
        1.32,
      );

    tl.eventCallback("onComplete", complete);

    // Progress readout, bound to real asset readiness.
    let raf = 0;
    const started = performance.now();
    const loop = () => {
      const elapsed = (performance.now() - started) / 1000;
      const seq = Math.min(1, elapsed / 1.5);
      const p = Math.round(Math.min(seq, Math.max(assetReadiness.current, 0.03)) * 100);
      setPct((prev) => (prev === p ? prev : p));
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
      className="fixed inset-0 z-[100] overflow-hidden bg-porcelain"
      style={{ opacity: status === "idle" ? 0 : 1 }}
      role="dialog"
      aria-modal="true"
      aria-label="Loading Fireblaze AI School"
    >
      {/* A clean warm ivory field with one soft orange bloom top-left, matching
          the daylight sky the hero opens on so the reveal is a continuation. */}
      <div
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

      {/* Skip control — the sequence is never a gate. */}
      <button
        type="button"
        onClick={() => complete()}
        className="group absolute right-5 top-5 flex items-center gap-2 rounded-[10px] border border-[rgba(58,26,12,0.22)] bg-white/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#3a1a0c] backdrop-blur-md transition-colors duration-300 hover:bg-white sm:right-7 sm:top-7"
      >
        Skip
        <span className="text-[13px] leading-none transition-transform duration-300 group-hover:translate-x-0.5">
          →
        </span>
      </button>

      {/* A single lightweight progress hairline — bound to real readiness. */}
      <div
        className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-[#ffd8be] to-molten transition-[width] duration-200 ease-out"
        style={{ width: `${pct}%` }}
        aria-hidden
      />
    </div>
  );
}
