"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { detectQuality, qualityRank, sceneStore, supportsWebGL } from "@/lib/scene-store";
import { loadGlobeTextures } from "@/lib/globe-textures";
import WebGLBoundary from "@/components/globe/WebGLBoundary";
import type { LoaderAnim } from "./FragmentLogo";
import LogoAssembly2D from "./LogoAssembly2D";

const LoaderScene = dynamic(() => import("./LoaderScene"), { ssr: false });

const FLAG = "fb.intro.v1";
/** Minimum time the cinematic sequence is allowed to occupy. */
const CORE_MS = 2450;
/**
 * Hard ceiling on waiting for the globe textures.
 *
 * The sequence used to wait for every map to finish before it would leave, so
 * a single stalled request left the loader — and therefore the whole site —
 * on screen indefinitely. The percentage still reports true readiness; it just
 * can no longer hold the page hostage.
 */
const MAX_ASSET_MS = 6000;

type Status = "idle" | "playing" | "leaving" | "done";

/**
 * FIREBLAZE — custom loading experience.
 *
 *   Stage 1 · Ignition          a glowing energy point appears
 *   Stage 2 · Fragment Assembly the five logo segments fly in from depth
 *   Stage 3 · Energy Activation an orange wave travels through the mark
 *   Stage 4 · Logo Lock         segments lock, a light sweep crosses the mark
 *   Stage 5 · Cinematic Portal  the camera pushes through the mark's negative
 *                               space and the ivory-and-orange Earth is
 *                               revealed behind it
 *
 * The percentage is bound to real asset readiness (the globe's texture set is
 * downloaded here and shared with the globe canvas), never to a fake timer.
 * Plays once per session, can be skipped, and is bypassed for reduced motion.
 */
export default function IntroLoader() {
  const [status, setStatus] = useState<Status>("idle");
  const [pct, setPct] = useState(0);
  const [lowPower, setLowPower] = useState(false);

  const anim = useRef<LoaderAnim>({
    t: 0,
    ignition: 0,
    assembly: 0,
    energy: 0,
    lock: 0,
    portal: 0,
  });
  const assetReadiness = useRef(0);
  const overlay = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);

  /* ------------------------------------------------------------- finishing */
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

  const leave = useCallback(
    (fast = false) => {
      if (doneRef.current || status === "leaving") return;
      setStatus("leaving");
      const d = fast ? 0.3 : 1;

      if (caption.current) {
        gsap.to(caption.current, {
          opacity: 0,
          y: -12,
          duration: d * 0.5,
          ease: "power2.in",
        });
      }

      gsap.to(anim.current, {
        portal: 1,
        duration: d,
        ease: fast ? "power1.in" : "power3.in",
      });

      // Reveal the site mid-portal so the crossover is seamless, not a cut.
      window.setTimeout(
        () => document.documentElement.classList.remove("fb-intro"),
        d * 420,
      );

      gsap.to(overlay.current, {
        opacity: 0,
        duration: d * 1.05,
        delay: d * 0.34,
        ease: "power2.inOut",
        onComplete: complete,
      });
    },
    [complete, status],
  );

  /* -------------------------------------------------------------- the run */
  useEffect(() => {
    const root = document.documentElement;

    // The pre-paint script only adds this class when the intro should play.
    if (!root.classList.contains("fb-intro")) {
      setStatus("done");
      return;
    }

    const quality = detectQuality();
    setLowPower(qualityRank(quality) <= 1 || !supportsWebGL());
    setStatus("playing");
    window.scrollTo(0, 0);

    let cancelled = false;

    // Real asset readiness drives the percentage.
    const assets = loadGlobeTextures(quality, (p) => {
      assetReadiness.current = p;
    }).catch(() => {
      assetReadiness.current = 1;
    });

    /* ------------------------------------------- stages 1 → 4, then hold */
    const a = anim.current;
    const tl = gsap.timeline();
    tl.to(a, { ignition: 1, duration: 0.42, ease: "power2.out" }, 0)
      .to(a, { assembly: 1, duration: 1.3, ease: "power2.inOut" }, 0.32)
      .to(a, { t: 1, duration: CORE_MS / 1000, ease: "none" }, 0)
      .to(a, { energy: 1, duration: 0.6, ease: "power2.inOut" }, 1.55)
      .to(a, { lock: 1, duration: 0.5, ease: "power3.out" }, 1.98);

    Promise.all([
      // textures, but never longer than the ceiling
      Promise.race([
        assets,
        new Promise((r) => setTimeout(r, MAX_ASSET_MS)),
      ]),
      new Promise((r) => setTimeout(r, CORE_MS)),
    ]).then(() => {
      if (cancelled) return;
      leave();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leave(true);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      tl.kill();
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------------------------ percentage readout (rAF) */
  useEffect(() => {
    if (status !== "playing") return;
    let raf = 0;
    let last = -1;
    const loop = () => {
      // never claim more than has actually loaded
      const p = Math.round(
        Math.min(anim.current.t, Math.max(assetReadiness.current, 0.02)) * 100,
      );
      if (p !== last) {
        last = p;
        setPct(p);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  /* ---------------------------------------------------- lock scroll */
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
      className="fixed inset-0 z-[100] overflow-hidden bg-[#ff8f4a]"
      style={{ opacity: status === "idle" ? 0 : 1 }}
      role="dialog"
      aria-modal="true"
      aria-label="Loading Fireblaze AI School"
    >
      {/* The cinematic orange-and-cream environment. It matches the daylight sky
          the hero opens on, so the portal transition is a continuation rather
          than a cut: bright cream falling into a rich orange band. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(58% 42% at 18% 8%, rgba(255,247,236,0.96), transparent 58%), radial-gradient(135% 125% at 50% 118%, #ffb27a 0%, #ff8f4a 32%, #ef5a1f 64%, #c53714 100%)",
        }}
        aria-hidden
      />
      {/* A warm bloom sitting behind the mark, so the ivory logo always has a
          lit field to read against. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(40% 36% at 50% 50%, rgba(255,238,218,0.55), transparent 72%)",
          mixBlendMode: "screen",
        }}
        aria-hidden
      />

      {/* the mark */}
      <div className="absolute inset-0 grid place-items-center">
        {lowPower ? (
          <LogoAssembly2D anim={anim} />
        ) : (
          <WebGLBoundary fallback={<LogoAssembly2D anim={anim} />}>
            <LoaderScene anim={anim} />
          </WebGLBoundary>
        )}
      </div>

      {/* top rail */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 sm:p-7">
        <span className="flex flex-col leading-none">
          <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#3a1a0c]">
            Fireblaze
          </span>
          <span className="mt-[3px] font-mono text-[8.5px] uppercase tracking-[0.3em] text-[rgba(58,26,12,0.62)]">
            AI School
          </span>
        </span>

        <button
          type="button"
          onClick={() => leave(true)}
          className="group flex items-center gap-2 rounded-[10px] border border-[rgba(58,26,12,0.28)] bg-white/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#3a1a0c] backdrop-blur-md transition-colors duration-300 hover:bg-white"
        >
          Skip intro
          <span className="text-[13px] leading-none transition-transform duration-300 group-hover:translate-x-0.5">
            →
          </span>
        </button>
      </div>

      {/* bottom rail: wordmark statement + real progress */}
      <div
        ref={caption}
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 sm:p-7"
      >
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[rgba(255,240,226,0.86)]">
            Ignite · Inspire · Innovate
          </p>
          <p className="mt-2 max-w-[30ch] text-[13px] leading-snug tracking-[-0.01em] text-[rgba(255,248,240,0.94)]">
            Igniting the Fireblaze experience
          </p>
        </div>

        <div className="text-right">
          <p className="tnum font-mono text-[32px] leading-none text-white sm:text-[40px]">
            {String(pct).padStart(3, "0")}
            <span className="ml-0.5 align-top text-[13px] opacity-60">%</span>
          </p>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.24em] text-[rgba(255,240,226,0.7)]">
            {pct < 100 ? "Preparing the globe" : "Entering"}
          </p>
        </div>
      </div>

      {/* progress hairline */}
      <div
        className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-[#ffd8be] to-white transition-[width] duration-200 ease-out"
        style={{ width: `${pct}%` }}
        aria-hidden
      />
    </div>
  );
}
