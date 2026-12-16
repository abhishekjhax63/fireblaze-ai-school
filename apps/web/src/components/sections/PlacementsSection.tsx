import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { HIRING_COMPANIES, PLACEMENT } from "@/lib/content";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 08 — Placements.
 *
 * Assistance, stated precisely. The disclaimer is part of the design, not
 * small print: Fireblaze does not offer placement guarantees, and the section
 * says so in the same weight as the numbers.
 */
export function PlacementsSection() {
  return (
    <SectionShell id="placements" index={8} phase={2}>
      <SectionHead
        index={8}
        eyebrow="Placements"
        title={
          <>
            Assistance you can <span className="fire-text">audit.</span>
          </>
        }
        lede="Structured interview preparation, internship routes and hiring connections. We publish outcomes only after verification, and we never promise a job."
      />

      <div className="mt-14 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {PLACEMENT.stats.map((s, i) => (
          <div
            key={s.label}
            className="glass flex flex-col rounded-[var(--radius-lg)] p-6 sm:p-7"
            data-reveal
            style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
          >
            <p className="display text-[clamp(1.9rem,4vw,2.7rem)] text-[var(--env-text)]">
              {s.value}
            </p>
            <p className="mt-4 text-[13px] font-medium leading-snug text-[var(--env-text)]">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <ul className="min-w-0 space-y-4" data-reveal>
          {PLACEMENT.bullets.map((b) => (
            <li key={b} className="flex gap-3 text-[14px] leading-relaxed text-[var(--env-text)]">
              <span className="mt-1.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-[var(--env-line)]">
                <Check className="h-2.5 w-2.5 text-molten" strokeWidth={3} />
              </span>
              {b}
            </li>
          ))}
        </ul>

        {/* `min-w-0` is load-bearing: the marquee track below is `w-max`, so
            without it this grid item's automatic minimum size is the track's
            full intrinsic width and it crushes the bullet column beside it. */}
        <div
          className="min-w-0"
          data-reveal
          style={{ "--reveal-delay": "120ms" } as CSSProperties}
        >
          <p className="label">Companies hiring our alumni</p>
          <div className="fade-x mt-4 overflow-hidden">
            <div className="marquee-track flex w-max gap-3">
              {[...HIRING_COMPANIES, ...HIRING_COMPANIES].map((c, i) => (
                <span
                  key={`${c}-${i}`}
                  className="rounded-full border border-[var(--env-line)] px-4 py-2 text-[12.5px] text-[var(--env-text-soft)]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-6 border-l-2 border-molten pl-4 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
            {PLACEMENT.disclaimer}
          </p>
        </div>
      </div>
    </SectionShell>
  );
}
