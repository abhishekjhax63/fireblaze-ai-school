"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { PROGRAM_CATEGORIES, type Program, type ProgramCategory } from "@/lib/programs";
import { cn } from "@/lib/utils";

type Filter = "All" | ProgramCategory;
const FILTERS: Filter[] = ["All", ...PROGRAM_CATEGORIES];

/**
 * The interactive programs deck.
 *
 * One card sits in the foreground while its neighbours fall back in perspective
 * on either side. It can be driven four ways — drag, the arrow keys, the arrow
 * controls, and the category filters — and each move is a single reversible
 * state change, so nothing about the animation depends on which input was used.
 */
export function ProgramDeck({ programs }: { programs: Program[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [active, setActive] = useState(0);
  const drag = useRef({ x: 0, dragged: false });

  const visible =
    filter === "All" ? programs : programs.filter((p) => p.category === filter);
  const count = visible.length;
  const index = Math.min(active, count - 1);

  const go = (delta: number) => {
    setActive((prev) => {
      const base = Math.min(prev, count - 1);
      return (base + delta + count) % count;
    });
  };

  const pick = (f: Filter) => {
    setFilter(f);
    setActive(0);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, dragged: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (Math.abs(e.clientX - d.x) > 6) d.dragged = true;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const delta = e.clientX - drag.current.x;
    if (Math.abs(delta) > 56) go(delta < 0 ? 1 : -1);
  };

  return (
    <div className="mt-12">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Program categories">
        {FILTERS.map((f) => {
          const on = f === filter;
          return (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => pick(f)}
              className={cn(
                "rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300",
                on
                  ? "border-molten bg-molten text-white"
                  : "border-[var(--env-line)] text-[var(--env-text-soft)] hover:border-[var(--env-text)] hover:text-[var(--env-text)]",
              )}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Deck. `overflow-hidden` is required: the side cards are placed on
          `translateX(calc(-50% + ±N%))`, so without clipping they extend the
          document's scroll width to several thousand pixels on a phone even
          though they are only meant to peek. The container is a little wider
          than the visible deck, so the peek survives the clip. */}
      <div
        className="relative mt-8 h-[560px] select-none overflow-hidden outline-none sm:h-[540px]"
        style={{ perspective: "1800px" }}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Career programs"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current.dragged = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            go(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(-1);
          }
        }}
      >
        {visible.map((p, i) => {
          const offset = i - index;
          const abs = Math.abs(offset);
          const hidden = abs > 2;
          const x = offset * 58;
          const rotate = offset * -7;
          const scale = abs === 0 ? 1 : abs === 1 ? 0.85 : 0.72;

          return (
            <div
              key={p.slug}
              className="absolute inset-y-3 left-1/2 w-[min(90vw,432px)] transition-all duration-700 [transition-timing-function:var(--ease-cine)]"
              style={{
                // The centring offset lives here rather than in a
                // `-translate-x-1/2` class: Tailwind v4 emits that as the
                // independent `translate` property, which would compose with
                // this `transform` and shift the card a second time.
                transform: `translateX(calc(-50% + ${x}%)) rotateY(${rotate}deg) scale(${scale})`,
                zIndex: 30 - abs,
                opacity: hidden ? 0 : abs === 0 ? 1 : abs === 1 ? 0.55 : 0.22,
                pointerEvents: hidden ? "none" : "auto",
                filter: abs === 0 ? "none" : "saturate(0.8)",
              }}
              aria-hidden={abs !== 0}
            >
              <ProgramDeckCard
                program={p}
                featured={abs === 0}
                onNavigate={(e) => {
                  if (drag.current.dragged) e.preventDefault();
                }}
              />
            </div>
          );
        })}

        {/* Arrow controls */}
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous program"
          className="glass-soft absolute left-1 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-[var(--env-text)] transition-transform duration-300 hover:scale-105"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next program"
          className="glass-soft absolute right-1 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-[var(--env-text)] transition-transform duration-300 hover:scale-105"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Position readout + dots */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <span className="label tnum">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
        <span className="flex items-center gap-1.5">
          {visible.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              aria-label={`Show ${p.shortName}`}
              onClick={() => setActive(i)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-400",
                i === index
                  ? "w-6 bg-[var(--env-accent)]"
                  : "w-1.5 bg-[var(--env-line)] hover:bg-[var(--env-text-soft)]",
              )}
            />
          ))}
        </span>
      </div>
    </div>
  );
}

/** A single deck card. The whole card is a link; a drag cancels navigation. */
function ProgramDeckCard({
  program,
  featured,
  onNavigate,
}: {
  program: Program;
  featured: boolean;
  onNavigate: (e: React.MouseEvent) => void;
}) {
  return (
    <Link
      href={`/programs/${program.slug}`}
      onClick={onNavigate}
      className="group block h-full"
      draggable={false}
    >
      <div
        className={cn(
          "relative flex h-full flex-col rounded-[var(--radius-xl)] p-7",
          featured ? "glass-deep deck-front" : "glass",
        )}
      >
        {featured && (
          <span className="absolute inset-x-7 top-0 h-px bg-gradient-to-r from-fire via-molten to-transparent" />
        )}

        <div className="flex items-start justify-between gap-4">
          <span className="label">{program.category}</span>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--env-line)] text-[var(--env-text-soft)] transition-colors duration-300 group-hover:border-molten group-hover:bg-molten group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </span>
        </div>

        <h3 className="editorial mt-6 text-[clamp(1.3rem,2.4vw,1.6rem)] text-[var(--env-text)]">
          {program.name}
        </h3>

        <p className="label mt-3 !tracking-[0.16em]">{program.badge}</p>

        <p className="pretty mt-4 flex-1 text-[13.5px] leading-relaxed text-[var(--env-text-soft)]">
          {program.summary}
        </p>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {program.stack.slice(0, 5).map((t) => (
            <span
              key={t}
              className="rounded-full border border-[var(--env-line)] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--env-text-soft)]"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="mt-6 flex items-end justify-between gap-4 border-t border-[var(--env-line)] pt-4">
          <div>
            <p className="label">Duration</p>
            <p className="mt-1 text-[13.5px] text-[var(--env-text)]">
              {program.duration}
            </p>
          </div>
          <div className="text-right">
            <p className="label">Fee</p>
            <p className="mt-1 text-[13.5px] font-medium text-[var(--env-text)]">
              {program.fee}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
