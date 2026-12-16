"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import { asset } from "@/lib/assets";
import { POSTER_EVENTS } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * The event posters, arranged as a compact editorial gallery.
 *
 * Posters carry the whole announcement — titles, logos, dates and QR codes — so
 * they are never cropped. Each one sits in a fixed-height glass frame and is
 * letterboxed with `object-fit: contain`, which keeps the card a predictable
 * size instead of a viewport-tall sheet, and expanding it opens the full
 * resolution artwork in a lightbox with zoom, close and keyboard navigation.
 *
 * Only posters whose file has actually been supplied are shown.
 */
type Poster = (typeof POSTER_EVENTS)[number] & { src: string; ratio: string };

const ITEMS: Poster[] = POSTER_EVENTS.flatMap((e) => {
  const slot = asset(e.poster);
  return slot.src ? [{ ...e, src: slot.src, ratio: slot.ratio }] : [];
});

export function PosterGallery() {
  const [open, setOpen] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);

  const step = useCallback(
    (d: number) =>
      setOpen((v) => (v === null ? v : (v + d + ITEMS.length) % ITEMS.length)),
    [],
  );

  const close = useCallback(() => {
    setOpen(null);
    setZoom(false);
  }, []);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "+" || e.key === "=") setZoom(true);
      if (e.key === "-") setZoom(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, step, close]);

  if (ITEMS.length === 0) return null;

  return (
    <>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((e, i) => (
          <article
            key={e.title}
            className="glass group flex flex-col overflow-hidden rounded-[var(--radius-lg)] transition-[transform,box-shadow] duration-500 [transition-timing-function:var(--ease-cine)] hover:-translate-y-1.5 hover:shadow-[0_38px_70px_-40px_rgba(122,44,10,0.62)]"
            data-reveal
            style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open the full poster for ${e.title}`}
              className="relative block w-full cursor-zoom-in"
            >
              {/* The letterbox: a fixed-height frame so every poster occupies the
                  same slot regardless of its own proportions. */}
              <span
                className="relative block h-[280px] w-full overflow-hidden border-b border-[var(--env-line)] sm:h-[320px]"
                style={{
                  background:
                    "radial-gradient(80% 70% at 50% 40%, rgba(255,247,237,0.9), rgba(255,226,199,0.55) 62%, rgba(245,196,160,0.4) 100%)",
                }}
              >
                <Image
                  src={e.src}
                  alt={`${e.title} — event poster`}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                  className="object-contain p-3 transition-transform duration-700 [transition-timing-function:var(--ease-cine)] group-hover:scale-[1.025]"
                  style={{ objectPosition: "center" }}
                />
                <span className="pointer-events-none absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_60%,transparent)] text-[var(--env-text)] opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </span>
            </button>

            <div className="flex flex-1 flex-col p-6">
              <span className="label !text-[9.5px]">{e.kind}</span>
              <h4 className="editorial mt-4 text-[17px] leading-snug text-[var(--env-text)]">
                {e.title}
              </h4>
              <p className="label mt-2.5">{e.meta}</p>
              <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                <div>
                  <p className="editorial text-[14px] text-[var(--env-text)]">
                    {e.speaker}
                  </p>
                  <p className="mt-1 text-[12px] text-[var(--env-text-soft)]">
                    {e.speakerRole}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="shrink-0 rounded-[8px] border border-[var(--env-line)] px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-[var(--env-text)] transition-colors duration-300 hover:bg-white/60"
                >
                  View poster
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* ------------------------------------------------ full-resolution view */}
      {open !== null && (
        <div
          className="fixed inset-0 z-[120] flex flex-col bg-[rgba(38,15,6,0.86)] backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label={`${ITEMS[open].title} poster`}
        >
          <div className="flex items-center justify-between gap-4 p-5 sm:p-7">
            <span className="tnum font-mono text-[11px] uppercase tracking-[0.24em] text-white/70">
              {String(open + 1).padStart(2, "0")} /{" "}
              {String(ITEMS.length).padStart(2, "0")}
            </span>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setZoom((z) => !z)}
                aria-pressed={zoom}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-white/50 hover:text-white"
                aria-label={zoom ? "Zoom out" : "Zoom in"}
              >
                {zoom ? (
                  <ZoomOut className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <ZoomIn className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
              <button
                type="button"
                onClick={close}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-white/50 hover:text-white"
                aria-label="Close poster"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div
            className={cn(
              "relative flex flex-1 overflow-auto px-5 pb-5 sm:px-16",
              zoom ? "items-start" : "items-center justify-center",
            )}
          >
            <button
              type="button"
              onClick={() => {
                step(-1);
                setZoom(false);
              }}
              className="fixed left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-white/50 hover:text-white sm:left-6"
              aria-label="Previous poster"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <div
              className={cn(
                "relative mx-auto shrink-0",
                zoom
                  ? "h-[150vh] w-[86vw] max-w-none sm:w-[70vw]"
                  : "h-[76vh] w-full max-w-4xl",
              )}
            >
              <Image
                src={ITEMS[open].src}
                alt={`${ITEMS[open].title} — event poster`}
                fill
                sizes="(min-width: 1024px) 60vw, 92vw"
                className="object-contain"
                style={{ objectPosition: "center" }}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                step(1);
                setZoom(false);
              }}
              className="fixed right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-white/50 hover:text-white sm:right-6"
              aria-label="Next poster"
            >
              <ArrowRight className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>

          <p className="px-5 pb-5 text-center text-[12px] text-white/62 sm:px-7">
            {ITEMS[open].meta}
          </p>
        </div>
      )}
    </>
  );
}
