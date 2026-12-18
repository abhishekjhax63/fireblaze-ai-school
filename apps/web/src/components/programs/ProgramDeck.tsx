"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { PROGRAM_CATEGORIES, type Program, type ProgramCategory } from "@/lib/programs";
import { cn } from "@/lib/utils";

type Filter = "All" | ProgramCategory;
const FILTERS: Filter[] = ["All", ...PROGRAM_CATEGORIES];

/** Milliseconds a card rests before the deck advances on its own. */
const AUTOPLAY_MS = 4500;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The interactive programs deck.
 *
 * One card sits in the foreground while its neighbours fall back in perspective
 * on either side. It can be driven five ways — drag, the arrow keys, the arrow
 * controls, the category filters, and its own auto-play — and each move is a
 * single reversible state change, so nothing about the animation depends on
 * which input was used.
 *
 * Auto-play is a self-contained loop: a requestAnimationFrame both moves the
 * card and fills the rail beneath it, so the two can never drift apart, and it
 * freezes in place — rather than resetting — whenever the reader hovers, drags,
 * focuses, leaves the tab, scrolls the deck out of view, or asks for reduced
 * motion.
 */
export function ProgramDeck({ programs }: { programs: Program[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  /** Bumped on every manual move so the auto-play loop restarts from zero. */
  const [cycle, setCycle] = useState(0);

  const drag = useRef({ x: 0, dragged: false });
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);

  const visible =
    filter === "All" ? programs : programs.filter((p) => p.category === filter);
  const count = visible.length;
  const index = Math.min(active, count - 1);

  const restart = () => {
    elapsed.current = 0;
    setCycle((c) => c + 1);
  };

  const go = (delta: number) => {
    setActive((prev) => {
      const base = Math.min(prev, count - 1);
      return (base + delta + count) % count;
    });
    restart();
  };

  const jump = (i: number) => {
    setActive(i);
    restart();
  };

  const pick = (f: Filter) => {
    setFilter(f);
    setActive(0);
    restart();
  };

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, dragged: false };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (Math.abs(e.clientX - d.x) > 6) d.dragged = true;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const delta = e.clientX - drag.current.x;
    if (Math.abs(delta) > 56) go(delta < 0 ? 1 : -1);
    setDragging(false);
  };

  // Reduced-motion preference and tab visibility both gate the loop.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMq = () => setReduced(mq.matches);
    mq.addEventListener("change", onMq);

    const onVis = () => setDocHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);

    return () => {
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Only run while the deck is actually on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const autoplay =
    !reduced && !hovering && !dragging && !userPaused && inView && !docHidden && count > 1;

  // A fresh cycle starts the rail from zero; while paused it simply holds.
  useEffect(() => {
    if (railRef.current) railRef.current.style.transform = "scaleX(0)";
  }, [cycle, index]);

  // The auto-play loop: advance the deck and fill the rail from one clock.
  useEffect(() => {
    if (!autoplay) return;
    const rail = railRef.current;
    const start = elapsed.current;
    let last = performance.now();
    let raf = 0;

    const step = (now: number) => {
      elapsed.current = start + (now - last);
      const p = Math.min(elapsed.current / AUTOPLAY_MS, 1);
      if (rail) rail.style.transform = `scaleX(${p})`;
      if (p >= 1) {
        go(1);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, index, cycle]);

  // Scroll-linked motion: the stage drifts gently against the page (parallax)
  // while the cards deal in one after another as the block climbs the viewport.
  // All of it is written straight onto the DOM as custom properties from a
  // single rAF, so nothing here re-renders React on scroll — the deck stays a
  // pure function of the reader's scroll position.
  useEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    let raf = 0;
    let queued = false;

    const paint = () => {
      queued = false;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // Where the block's centre sits relative to the middle of the viewport,
      // squashed to -1 (well above the fold) … +1 (well below it).
      const centre = rect.top + rect.height / 2;
      const c = Math.max(-1, Math.min(1, (centre - vh / 2) / vh));
      stage.style.setProperty("--deck-py", `${(-c * 22).toFixed(2)}px`);

      // 0 while the block is still below the fold, 1 once its top has climbed
      // to roughly a third of the way up the viewport.
      const enter = clamp01((vh - rect.top) / (vh * 0.62));
      stage.querySelectorAll<HTMLElement>(".deck-slot").forEach((slot) => {
        const off = Math.abs(Number(slot.dataset.offset ?? 0));
        const s = clamp01((enter - off * 0.11) / 0.5);
        slot.style.setProperty("--slot-y", `${((1 - s) * 58).toFixed(2)}px`);
      });
    };

    const request = () => {
      if (queued) return;
      queued = true;
      raf = requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [reduced, filter, index]);

  return (
    <div className="mt-12" ref={rootRef}>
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

      <div className="deck-stage relative mt-8" ref={stageRef}>
        {/* Stage light behind the deck — a defined warm pool plus a flowing
            energy filament. Both are decorative and sit under the cards. */}
        <span aria-hidden className="deck-spotlight" />
        <span aria-hidden className="deck-filament" />

        {/* Deck. `overflow-hidden` is required: the side cards are placed on
            `translateX(calc(-50% + ±N%))`, so without clipping they extend the
            document's scroll width to several thousand pixels on a phone even
            though they are only meant to peek. The container is a little wider
            than the visible deck, so the peek survives the clip. */}
        <div
          className="relative h-[560px] select-none overflow-hidden outline-none sm:h-[540px]"
          style={{ perspective: "1800px" }}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label="Career programs"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocusCapture={() => setHovering(true)}
          onBlurCapture={() => setHovering(false)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current.dragged = false;
            setDragging(false);
          }}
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
                data-depth={Math.min(abs, 2)}
                data-offset={offset}
                className="deck-slot absolute inset-y-3 left-1/2 w-[min(90vw,432px)]"
                style={{
                  // The centring offset lives here rather than in a
                  // `-translate-x-1/2` class: Tailwind v4 emits that as the
                  // independent `translate` property, which would compose with
                  // this `transform` and shift the card a second time.
                  transform: `translateX(calc(-50% + ${x}%)) rotateY(${rotate}deg) scale(${scale})`,
                  zIndex: 30 - abs,
                  opacity: hidden ? 0 : abs === 0 ? 1 : abs === 1 ? 0.55 : 0.22,
                  pointerEvents: hidden ? "none" : "auto",
                }}
                aria-hidden={abs !== 0}
              >
                {/* Separately layered so the scroll stagger (--slot-y, written
                    every frame) never fights the slot's own 700ms transition. */}
                <div className="deck-par h-full">
                  <ProgramDeckCard
                    program={p}
                    featured={abs === 0}
                    onNavigate={(e) => {
                      if (drag.current.dragged) e.preventDefault();
                    }}
                  />
                </div>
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

        {/* Floor — the deck floats above a glossy plane: a flipped glass shell
            carries the reflection and a pooled glow lights the contact line. */}
        <div className="deck-floor" aria-hidden>
          <span className="deck-floor-glow" />
          <span className="deck-floor-sheet" />
        </div>
      </div>

      {/* Auto-play rail — shows how long until the next card. */}
      <div className="deck-rail" aria-hidden>
        <span ref={railRef} className="deck-rail-fill" />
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
              onClick={() => jump(i)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-400",
                i === index
                  ? "w-6 bg-[var(--env-accent)]"
                  : "w-1.5 bg-[var(--env-line)] hover:bg-[var(--env-text-soft)]",
              )}
            />
          ))}
        </span>
        {!reduced && (
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? "Resume auto-play" : "Pause auto-play"}
            aria-pressed={userPaused}
            className="glass-soft grid h-8 w-8 place-items-center rounded-full text-[var(--env-text)] transition-transform duration-300 hover:scale-105"
          >
            {userPaused ? (
              <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
        )}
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
          // The foreground card carries the cursor-responsive tilt; the
          // pointer position is written onto it by <SolarTouch />.
          featured ? "glass-deep deck-front deck-tilt" : "glass",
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
