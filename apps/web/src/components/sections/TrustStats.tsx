import type { CSSProperties } from "react";
import { StatValue } from "@/components/ui/Counter";
import { TRUST_STATS } from "@/lib/content";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 02 — Trust / record.
 *
 * Four verified figures set as an editorial plate. The hairline grid is built
 * from `gap-px` over a line-coloured background so the dividers stay crisp at
 * every breakpoint without border-collapse hacks.
 */
export function TrustStats() {
  return (
    <SectionShell id="trust" index={2} phase={0}>
      <SectionHead
        index={2}
        eyebrow="The record"
        title={
          <>
            Built in Nagpur, <span className="fire-text">measured in outcomes.</span>
          </>
        }
        lede="Fireblaze has been teaching technical skills in central India since 2017. These are the figures we publish, and only once they can be verified."
      />

      <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-4">
        {TRUST_STATS.map((s, i) => (
          <div
            key={s.label}
            className="bg-[color-mix(in_oklab,var(--env-surface)_72%,transparent)] p-6 backdrop-blur-md sm:p-7"
            data-reveal
            style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
          >
            <p className="display text-[clamp(2rem,4.4vw,3rem)] text-[var(--env-text)]">
              <StatValue value={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-4 text-[13.5px] font-medium leading-snug text-[var(--env-text)]">
              {s.label}
            </p>
            <p className="label mt-1.5">{s.note}</p>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
