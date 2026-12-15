import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { HIRING_COMPANIES, PLACEMENT } from "@/lib/content";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 07 — Placements.
 *
 * Assistance, stated precisely. The disclaimer is part of the design, not
 * small print: Fireblaze does not offer placement guarantees, and the section
 * says so in the same weight as the numbers.
 */
export function PlacementsSection() {
  return (
    <SectionShell id="placements" index={7} phase={2}>
      <SectionHead
        index={7}
        eyebrow="Placements"
        title={
          <>
            Assistance you can <span className="fire-text">audit.</span>
          </>
        }
        lede="Structured interview preparation, internship routes and hiring connections. We publish outcomes only after verification, and we never promise a job."
      />

      <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-4">
        {PLACEMENT.stats.map((s, i) => (
          <div
            key={s.label}
            className="bg-[color-mix(in_oklab,var(--env-surface)_72%,transparent)] p-6 backdrop-blur-md sm:p-7"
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

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
        <ul className="space-y-4" data-reveal>
          {PLACEMENT.bullets.map((b) => (
            <li key={b} className="flex gap-3 text-[14px] leading-relaxed text-[var(--env-text)]">
              <span className="mt-1.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-[var(--env-line)]">
                <Check className="h-2.5 w-2.5 text-molten" strokeWidth={3} />
              </span>
              {b}
            </li>
          ))}
        </ul>

        <div data-reveal style={{ "--reveal-delay": "120ms" } as CSSProperties}>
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
