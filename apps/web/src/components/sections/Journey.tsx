import type { CSSProperties } from "react";
import { SKILL_CARDS } from "@/lib/content";
import { JOURNEY } from "@/lib/programs";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 05 — The learning journey.
 *
 * Fireblaze's five-stage model, presented as a single horizontal timeline on
 * large screens (the connector line threads the numbered nodes) and as a
 * stacked list on small ones.
 */
export function Journey() {
  return (
    <SectionShell id="journey" index={5} phase={2}>
      <SectionHead
        index={5}
        eyebrow="The learning journey"
        title={
          <>
            From first fundamentals <span className="fire-text">to first offer letter.</span>
          </>
        }
        lede="One five-stage model runs through every program. It is why the work in month six looks like the work in the job."
      />

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {SKILL_CARDS.map((c, i) => (
          <div
            key={c.n}
            className="border-t border-[var(--env-line)] pt-6"
            data-reveal
            style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
          >
            <span className="label tnum">{c.n}</span>
            <h3 className="editorial mt-4 text-[17px] text-[var(--env-text)]">
              {c.title}
            </h3>
            <p className="pretty mt-3 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
              {c.body}
            </p>
          </div>
        ))}
      </div>

      <div className="relative mt-16">
        <div
          className="absolute left-[33px] right-[33px] top-[33px] hidden h-px bg-[var(--env-line)] lg:block"
          aria-hidden
        />

        <ol className="grid gap-10 lg:grid-cols-5 lg:gap-6">
          {JOURNEY.map((s, i) => (
            <li
              key={s.key}
              data-reveal
              style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}
            >
              <span className="relative z-10 grid h-[66px] w-[66px] place-items-center rounded-full border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_70%,transparent)] font-mono text-[13px] tracking-[0.14em] text-[var(--env-text)] backdrop-blur-md">
                {s.n}
              </span>

              <h3 className="editorial mt-6 text-[19px] text-[var(--env-text)]">
                {s.title}
              </h3>
              <p className="label mt-2">{s.line}</p>
              <p className="pretty mt-3 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                {s.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </SectionShell>
  );
}
