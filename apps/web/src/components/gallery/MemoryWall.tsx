"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from "lucide-react";
import { asset, type AssetKey } from "@/lib/assets";
import { INDUSTRY_TALKS_COUNT } from "@/lib/content";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Data — every frame below maps to a real, supplied Fireblaze file.          */
/* -------------------------------------------------------------------------- */

const CATEGORIES = [
  "All Experiences",
  "Classroom Moments",
  "Expert Sessions",
  "Workshops",
  "Community",
] as const;

type Category = (typeof CATEGORIES)[number];
type ItemCategory = Exclude<Category, "All Experiences">;

type Item = {
  key: AssetKey;
  /** Photographs are cropped to fill; posters keep their own proportions. */
  kind: "photo" | "poster";
  category: ItemCategory;
  /** Compact category label shown above the title. */
  label: string;
  title: string;
  meta: string;
  /** Grid footprint (tablet / desktop). */
  span: string;
  /** Media height at each breakpoint. */
  media: string;
  sizes: string;
  /** object-position for cover photographs — keeps faces in frame. */
  pos?: string;
};

const RAW_ITEMS: Item[] = [
  {
    key: "mouSigning",
    kind: "photo",
    category: "Community",
    label: "Community",
    title: "Partnership signing ceremony",
    meta: "Vidarbha Global Foundation · Nagpur",
    span: "sm:col-span-2 lg:col-span-8",
    media: "h-[190px] sm:h-[280px] lg:h-[300px]",
    sizes: "(min-width: 1024px) 66vw, (min-width: 640px) 94vw, 94vw",
    pos: "center",
  },
  {
    key: "classroomA",
    kind: "photo",
    category: "Classroom Moments",
    label: "Classroom Moment",
    title: "Batch certificate presentation",
    meta: "Nagpur classroom",
    span: "sm:col-span-1 lg:col-span-4",
    media: "h-[240px] sm:h-[280px] lg:h-[300px]",
    sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 46vw, 94vw",
    pos: "center 42%",
  },
  {
    key: "guestLecture",
    kind: "poster",
    category: "Expert Sessions",
    label: "Expert Session",
    title: "Think Global, Start in Nagpur",
    meta: "Ashish Bhambhani · Google, Zurich",
    span: "sm:col-span-1 lg:col-span-4",
    media: "h-[300px] sm:h-[280px] lg:h-[300px]",
    sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 46vw, 94vw",
  },
  {
    key: "workshop",
    kind: "poster",
    category: "Workshops",
    label: "Workshop",
    title: "AI Systems to Run and Scale a Business",
    meta: "Shivam Khandelwal · Powered by TiE Nagpur",
    span: "sm:col-span-1 lg:col-span-4",
    media: "h-[300px] sm:h-[280px] lg:h-[300px]",
    sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 46vw, 94vw",
  },
];

/** Any slot without a supplied file is simply not rendered. */
const ITEMS: Item[] = RAW_ITEMS.filter((i) => Boolean(asset(i.key).src));

/* -------------------------------------------------------------------------- */
/*  Caption — compact label + clear title + verified supporting line.          */
/* -------------------------------------------------------------------------- */

function Caption({ item, delay }: { item: Item; delay: number }) {
  return (
    <span
      className="flex flex-1 items-start justify-between gap-3 px-2.5 pb-2 pt-3.5"
      data-reveal
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      <span className="min-w-0">
        <span className="label block !text-[9.5px] !tracking-[0.2em]">
          {item.label}
        </span>
        <span className="editorial mt-2 block text-[15px] leading-snug text-[var(--env-text)]">
          {item.title}
        </span>
        <span className="mt-1.5 block text-[12px] leading-snug text-[var(--env-text-soft)]">
          {item.meta}
        </span>
      </span>
      <span
        aria-hidden
        className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--env-line)] text-[var(--env-text-soft)] transition-[transform,color,border-color] duration-500 [transition-timing-function:var(--ease-spring)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-[var(--env-accent)] group-hover:text-[var(--env-accent)]"
      >
        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
      </span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */

function Tile({
  item,
  index,
  featured,
  onOpen,
}: {
  item: Item;
  index: number;
  featured: boolean;
  onOpen: () => void;
}) {
  const src = asset(item.key).src;
  if (!src) return null;

  // Poster previews sit in a portrait-friendly frame on a phone so the artwork
  // is not stretched across a full-width letterbox.
  const posterFit = item.kind === "poster";

  return (
    <div
      className={cn(item.span, "min-w-0")}
      data-reveal={featured ? "mask" : true}
      style={{ "--reveal-delay": `${index * 90}ms` } as CSSProperties}
    >
      <div className={featured ? "mask-inner h-full" : "h-full"}>
        <button
          type="button"
          onClick={onOpen}
          data-field-quiet
          aria-label={`Open ${item.title}`}
          className={cn(
            "photo-frame group flex h-full w-full cursor-zoom-in flex-col text-left",
            "transition-transform duration-500 [transition-timing-function:var(--ease-spring)] motion-safe:hover:-translate-y-1.5",
            posterFit && "mx-auto max-w-[340px] sm:max-w-none",
          )}
        >
          <span className="relative block w-full shrink-0 overflow-hidden rounded-[16px]">
            <span className={cn("relative block w-full overflow-hidden", item.media)}>
              <Image
                src={src}
                alt={item.title}
                fill
                sizes={item.sizes}
                className={cn(
                  "transition-transform duration-[900ms] [transition-timing-function:var(--ease-cine)] motion-safe:group-hover:scale-[1.045]",
                  posterFit ? "object-contain p-3" : "object-cover",
                )}
                style={{ objectPosition: item.pos ?? "center" }}
              />
            </span>

            <span
              aria-hidden
              className="pointer-events-none absolute right-3 top-3 grid h-8 w-8 scale-90 place-items-center rounded-full border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_58%,transparent)] text-[var(--env-text)] opacity-0 backdrop-blur-md transition-[opacity,transform] duration-500 [transition-timing-function:var(--ease-spring)] group-hover:scale-100 group-hover:opacity-100"
            >
              <Expand className="h-3.5 w-3.5" strokeWidth={1.75} />
            </span>
          </span>

          <Caption item={item} delay={index * 90 + 140} />
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Editorial tile — fills the bento's third column with verified facts.       */
/* -------------------------------------------------------------------------- */

const FACTS: [string, string][] = [
  ["Since", "2017"],
  ["Centres", "03"],
  ["Talks", `${INDUSTRY_TALKS_COUNT}+`],
];

function EditorialTile({ delay }: { delay: number }) {
  return (
    <div
      data-reveal
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
      className="photo-frame sm:col-span-1 lg:col-span-4"
    >
      <div className="flex h-full flex-col justify-between p-5 sm:p-6">
        <span className="label !text-[9.5px] !tracking-[0.2em]">
          The Fireblaze Experience
        </span>
        <p className="display mt-5 text-[clamp(1.3rem,2.4vw,1.7rem)] text-[var(--env-text)]">
          Real rooms. Real sessions.{" "}
          <span className="fire-text">Real people.</span>
        </p>
        <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-[var(--env-line)] pt-5">
          {FACTS.map(([k, v]) => (
            <div key={k}>
              <dt className="label !text-[9px]">{k}</dt>
              <dd className="editorial tnum mt-2 text-[20px] text-[var(--env-text)]">
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export function MemoryWall() {
  const [active, setActive] = useState<Category>("All Experiences");
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);

  const visible = useMemo(
    () =>
      active === "All Experiences"
        ? ITEMS
        : ITEMS.filter((i) => i.category === active),
    [active],
  );

  const counts = useMemo(() => {
    const m = new Map<Category, number>();
    m.set("All Experiences", ITEMS.length);
    for (const i of ITEMS) m.set(i.category, (m.get(i.category) ?? 0) + 1);
    return m;
  }, []);

  const step = useCallback(
    (d: number) =>
      setOpen((v) =>
        v === null ? v : (v + d + visible.length) % visible.length,
      ),
    [visible.length],
  );

  const close = useCallback(() => setOpen(null), []);

  // A filter change can leave the viewer pointing at a card that no longer
  // exists, so it is always dismissed first.
  useEffect(() => setOpen(null), [active]);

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

  const current = open !== null ? visible[open] : undefined;
  const currentSrc = current ? asset(current.key).src : null;

  return (
    <>
      <div className="mx-auto mt-10 w-full max-w-[1260px] sm:mt-12">
        {/* ------------------------------------------- glass category controls */}
        <div
          role="group"
          aria-label="Filter experiences"
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((c) => {
            const n = counts.get(c) ?? 0;
            if (n === 0) return null;
            const on = c === active;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(c)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-medium tracking-[-0.01em] transition-[color,border-color,background-color,transform] duration-500 [transition-timing-function:var(--ease-cine)]",
                  on
                    ? "border border-[color-mix(in_oklab,var(--env-accent)_58%,transparent)] bg-[color-mix(in_oklab,var(--env-accent)_16%,transparent)] text-[var(--env-text)]"
                    : "glass-soft text-[var(--env-text-soft)] hover:-translate-y-0.5 hover:text-[var(--env-text)]",
                )}
              >
                {c}
                <span
                  className={cn(
                    "tnum font-mono text-[10px]",
                    on ? "text-[var(--env-accent)]" : "opacity-50",
                  )}
                >
                  {String(n).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        {/* -------------------------------------------------- editorial bento */}
        <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-12">
          {visible.map((item, i) => (
            <Tile
              key={item.key}
              item={item}
              index={i}
              featured={i === 0}
              onOpen={() => setOpen(i)}
            />
          ))}
          {active === "All Experiences" && <EditorialTile delay={visible.length * 90} />}
        </div>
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
              {String(visible.length).padStart(2, "0")}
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
