"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import type { AssetKey } from "@/lib/assets";
import { cn } from "@/lib/utils";

type Tile = {
  key: AssetKey;
  caption: string;
  /** Column span on the 12-col desktop grid. */
  span: string;
  /** Static vertical lift, in rem, to break the baseline. */
  lift: number;
  /** Scroll parallax travel in px — bigger = nearer the camera. */
  depth: number;
};

/**
 * An asymmetrical arrangement of real Fireblaze photographs.
 *
 * Tiles sit at different depths and drift at different speeds as the section
 * scrolls, so the wall reads as a physical collection of glass-framed prints
 * rather than a uniform grid. Any tile expands into a full-screen gallery.
 *
 * Every slot resolves through <SmartImage />: until a real photograph is
 * supplied it shows the honest placeholder naming the exact file required —
 * no stock or generated people are ever shown.
 */
const TILES: Tile[] = [
  { key: "classroomA", caption: "Classroom batch, Nagpur", span: "lg:col-span-5", lift: 0, depth: 30 },
  { key: "techLeague", caption: "Fireblaze Tech League — demo day", span: "lg:col-span-4", lift: 2.5, depth: 52 },
  { key: "studentWorking", caption: "Building during a session", span: "lg:col-span-3", lift: 0.6, depth: 18 },
  { key: "workshop", caption: "Free workshop in progress", span: "lg:col-span-4", lift: 0, depth: 22 },
  { key: "studentGroup", caption: "Students collaborating on a capstone", span: "lg:col-span-5", lift: 2.2, depth: 46 },
  { key: "guestLecture", caption: "Industry talk", span: "lg:col-span-3", lift: 0.4, depth: 28 },
  { key: "campusSession", caption: "Campus session at a partner college", span: "lg:col-span-3", lift: 0, depth: 20 },
  { key: "awardCeremony", caption: "Award ceremony", span: "lg:col-span-4", lift: 2.6, depth: 40 },
];

export function MemoryWall() {
  const wrap = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLDivElement | null)[]>([]);
  const [open, setOpen] = useState<number | null>(null);

  /* ------------------------------------------------ scroll parallax depth */
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let raf = 0;
    let visible = true;

    const loop = () => {
      if (visible) {
        const vh = window.innerHeight;
        tiles.current.forEach((el, i) => {
          if (!el) return;
          const r = el.getBoundingClientRect();
          if (r.bottom < -120 || r.top > vh + 120) return;
          const mid = r.top + r.height / 2 - vh / 2;
          const off = -(mid / vh) * TILES[i].depth;
          el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onVis = () => {
      visible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  /* ------------------------------------------------------- gallery controls */
  const step = useCallback(
    (d: number) =>
      setOpen((v) => (v === null ? v : (v + d + TILES.length) % TILES.length)),
    [],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, step]);

  return (
    <>
      <div
        ref={wrap}
        className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12"
        style={{ perspective: "1600px" }}
      >
        {TILES.map((t, i) => (
          <div
            key={t.key}
            ref={(el) => {
              tiles.current[i] = el;
            }}
            className={cn(t.span, "will-change-transform")}
            style={{ marginTop: `${t.lift}rem` }}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block w-full text-left"
              aria-label={`Open ${t.caption}`}
            >
              <div className="glass-deep relative overflow-hidden rounded-[var(--radius-lg)] p-2 transition-transform duration-500 group-hover:-translate-y-1">
                <SmartImage
                  assetKey={t.key}
                  className="rounded-[calc(var(--radius-lg)-6px)]"
                  sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 92vw"
                />
                <span className="pointer-events-none absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_55%,transparent)] text-[var(--env-text)] opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </div>
              <p className="label mt-3 !text-[10px] text-[var(--env-text-soft)]">
                {t.caption}
              </p>
            </button>
          </div>
        ))}
      </div>

      {/* ------------------------------------------------- full-screen gallery */}
      {open !== null && (
        <div
          className="fixed inset-0 z-[120] flex flex-col bg-[rgba(6,8,14,0.82)] backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label="Photo gallery"
        >
          <div className="flex items-center justify-between p-5 sm:p-7">
            <span className="tnum font-mono text-[11px] uppercase tracking-[0.24em] text-white/70">
              {String(open + 1).padStart(2, "0")} / {String(TILES.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-white/50 hover:text-white"
              aria-label="Close gallery"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-5 pb-5 sm:px-16">
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-3 grid h-11 w-11 place-items-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-white/50 hover:text-white sm:left-6"
              aria-label="Previous photo"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <figure className="glass-deep w-full max-w-4xl overflow-hidden rounded-[var(--radius-lg)] p-2">
              <SmartImage
                assetKey={TILES[open].key}
                className="rounded-[calc(var(--radius-lg)-6px)]"
                sizes="(min-width: 1024px) 60vw, 92vw"
              />
              <figcaption className="px-2 pb-1 pt-3 text-[13px] text-[var(--env-text-soft)]">
                {TILES[open].caption}
              </figcaption>
            </figure>

            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-3 grid h-11 w-11 place-items-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-white/50 hover:text-white sm:right-6"
              aria-label="Next photo"
            >
              <ArrowRight className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
