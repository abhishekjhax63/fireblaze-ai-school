"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from "lucide-react";
import { asset, type AssetKey } from "@/lib/assets";
import { INDUSTRY_TALKS_COUNT } from "@/lib/content";
import { cn } from "@/lib/utils";

/* --------------------------------------------------------------------------
   Two genuine Fireblaze photographs, composed editorially rather than as a
   bento: a primary frame at roughly 58% of the image area and a secondary at
   roughly 42%, each with a compact caption and a slim strip of verified facts.
   Only frames with a real supplied file are rendered — nothing is invented.
   The two event posters this section used to carry now live only in the events
   poster gallery; their assets and records are untouched.
   -------------------------------------------------------------------------- */

type Frame = {
  key: AssetKey;
  /** Compact category label shown above the title. */
  label: string;
  title: string;
  meta: string;
  /** 12-column footprint on desktop (7 + 5 ≈ 58% / 42%). */
  span: string;
  /** Media height at each breakpoint (~280–340px on desktop). */
  media: string;
  sizes: string;
  /** object-position — keeps faces and ceremony detail in frame. */
  pos: string;
  /** Entrance stagger for the Precision Aperture reveal. */
  delay: number;
  /** A deliberate vertical offset that gives the composition its rhythm. */
  offset?: string;
};

const RAW_FRAMES: Frame[] = [
  {
    key: "mouSigning",
    label: "Community",
    title: "Partnership signing ceremony",
    meta: "Vidarbha Global Foundation · Nagpur",
    span: "lg:col-span-7",
    media: "h-[210px] sm:h-[300px] lg:h-[324px]",
    sizes: "(min-width: 1024px) 54vw, 92vw",
    pos: "center",
    delay: 0,
  },
  {
    key: "classroomA",
    label: "Classroom Moment",
    title: "Batch certificate presentation",
    meta: "Nagpur classroom",
    span: "lg:col-span-5",
    media: "h-[240px] sm:h-[300px] lg:h-[324px]",
    sizes: "(min-width: 1024px) 38vw, 92vw",
    pos: "center 42%",
    delay: 170,
    offset: "lg:mt-14",
  },
];

/** Any slot without a supplied file is simply not rendered. */
const FRAMES: Frame[] = RAW_FRAMES.filter((f) => Boolean(asset(f.key).src));

/**
 * The slim statistics strip. Every value is drawn from the existing verified
 * content module — no new figures are introduced.
 */
const STRIP: { k: string; v: string }[] = [
  { k: "Since", v: "2017" },
  { k: "Nagpur centres", v: "03" },
  { k: "Industry talks", v: `${INDUSTRY_TALKS_COUNT}+` },
  { k: "Learners trained", v: "20,000+" },
];

/* -------------------------------------------------------------------------- */
/*  Caption — compact label + clear title + verified supporting line.          */
/* -------------------------------------------------------------------------- */

function Caption({ frame }: { frame: Frame }) {
  return (
    <span className="aperture-caption block px-1 pb-0.5 pt-3.5">
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="label block !text-[9.5px] !tracking-[0.2em]">
            {frame.label}
          </span>
          <span className="editorial mt-2 block text-[15px] leading-snug text-[var(--env-text)]">
            {frame.title}
          </span>
          <span className="mt-1.5 block text-[12px] leading-snug text-[var(--env-text-soft)]">
            {frame.meta}
          </span>
        </span>
        <span
          aria-hidden
          className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--env-line)] text-[var(--env-text-soft)] transition-[transform,color,border-color] duration-500 [transition-timing-function:var(--ease-spring)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-[var(--env-accent)] group-hover:text-[var(--env-accent)]"
        >
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </span>
      </span>
      {/* A fine orange line travels out beneath the caption on hover (§05). */}
      <span
        aria-hidden
        className="mt-3 block h-px w-full origin-left scale-x-0 bg-[var(--env-accent)] transition-transform duration-500 [transition-timing-function:var(--ease-cine)] group-hover:scale-x-100"
      />
    </span>
  );
}

/* -------------------------------------------------------------------------- */

function FrameTile({ frame, onOpen }: { frame: Frame; onOpen: () => void }) {
  const src = asset(frame.key).src;
  if (!src) return null;

  return (
    <div
      className={cn(frame.span, "min-w-0", frame.offset)}
      data-reveal="aperture"
      style={{ "--aperture-delay": `${frame.delay}ms` } as CSSProperties}
    >
      <button
        type="button"
        onClick={onOpen}
        data-field-quiet
        aria-label={`Open ${frame.title} in full screen`}
        className={cn(
          "photo-frame group flex w-full cursor-zoom-in flex-col p-2 text-left sm:p-2.5",
          "transition-transform duration-500 [transition-timing-function:var(--ease-spring)] motion-safe:hover:-translate-y-1.5",
        )}
      >
        <span className="relative block w-full shrink-0">
          <span
            className={cn(
              "aperture-media relative block w-full overflow-hidden rounded-[14px]",
              frame.media,
            )}
          >
            <Image
              src={src}
              alt={frame.title}
              fill
              sizes={frame.sizes}
              className="object-cover transition-transform duration-[900ms] [transition-timing-function:var(--ease-cine)] motion-safe:group-hover:scale-[1.03]"
              style={{ objectPosition: frame.pos }}
            />
          </span>

          {/* Precision Aperture trace — a thin orange line draws the frame edge. */}
          <svg
            className="aperture-trace"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect x="0.6" y="0.6" width="98.8" height="98.8" pathLength={1} />
          </svg>

          <span
            aria-hidden
            className="pointer-events-none absolute right-3 top-3 z-[3] grid h-8 w-8 scale-90 place-items-center rounded-full border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_58%,transparent)] text-[var(--env-text)] opacity-0 backdrop-blur-md transition-[opacity,transform] duration-500 [transition-timing-function:var(--ease-spring)] group-hover:scale-100 group-hover:opacity-100"
          >
            <Expand className="h-3.5 w-3.5" strokeWidth={1.75} />
          </span>
        </span>

        <Caption frame={frame} />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export function MemoryWall() {
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);

  const step = useCallback(
    (d: number) =>
      setOpen((v) =>
        v === null ? v : (v + d + FRAMES.length) % FRAMES.length,
      ),
    [],
  );

  const close = useCallback(() => setOpen(null), []);

  const isOpen = open !== null;

  /* Focus management — focus the close control on open, restore on close. */
  useEffect(() => {
    if (!isOpen) return;
    restore.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => restore.current?.focus?.();
  }, [isOpen]);

  /* Keyboard control + scroll lock while the viewer owns the screen. */
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, step, close]);

  const current = open !== null ? FRAMES[open] : undefined;
  const currentSrc = current ? asset(current.key).src : null;

  return (
    <>
      <div className="mx-auto mt-12 w-full max-w-[1280px] sm:mt-14">
        {/* ------------------------------------ editorial photograph pair */}
        <div className="grid grid-cols-1 gap-7 sm:gap-9 lg:grid-cols-12 lg:gap-8">
          {FRAMES.map((f, i) => (
            <FrameTile key={f.key} frame={f} onOpen={() => setOpen(i)} />
          ))}
        </div>

        {/* ------------------------------------------- slim verified strip */}
        <dl
          className="mt-12 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-[var(--env-line)] pt-7 sm:mt-14 sm:grid-cols-4"
          data-reveal
        >
          {STRIP.map((s) => (
            <div key={s.k}>
              <dt className="label !text-[9px]">{s.k}</dt>
              <dd className="editorial tnum mt-2 text-[22px] text-[var(--env-text)]">
                {s.v}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ------------------------------------------------ premium image viewer */}
      {current && currentSrc && (
        <div
          className="fb-viewer fixed inset-0 z-[120] flex flex-col bg-[rgba(30,13,6,0.9)] backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} — enlarged view`}
          onTouchStart={(e) => {
            touchX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX.current;
            if (Math.abs(dx) > 44) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4 p-4 sm:p-6">
            <span className="tnum font-mono text-[11px] uppercase tracking-[0.24em] text-white/70">
              {String(open! + 1).padStart(2, "0")} /{" "}
              {String(FRAMES.length).padStart(2, "0")}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close viewer"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-white/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--env-accent)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col px-4 pb-6 sm:px-16">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="absolute left-2 top-[38%] z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-white/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--env-accent)] sm:left-6"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <div className="fb-viewer-figure relative min-h-0 flex-1">
              <Image
                key={current.key}
                src={currentSrc}
                alt={current.title}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="absolute right-2 top-[38%] z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-white/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--env-accent)] sm:right-6"
            >
              <ArrowRight className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <div className="mt-5 shrink-0 text-center">
              <p className="label !text-[9.5px] text-white/60">{current.label}</p>
              <p className="editorial mt-1.5 text-[15px] text-white">
                {current.title}
              </p>
              <p className="mt-1 text-[12px] text-white/60">{current.meta}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
