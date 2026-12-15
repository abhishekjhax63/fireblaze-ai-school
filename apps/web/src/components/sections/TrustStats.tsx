import type { CSSProperties } from "react";
import { StatValue } from "@/components/ui/Counter";
import { TRUST_STATS } from "@/lib/content";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 02 — About Fireblaze.
 *
 * The reference's asymmetric editorial opening: the copy sits in a narrow
 * column on the left with real negative space beside it, and the enormous
 * ivory-and-orange Earth owns the right half — the camera station for this
 * section parks it hard to the right, past the viewport edge. Below, the four
 * verified figures sit as a horizontal row of premium glass cards rather than
 * a hairline grid, so the section reads as an editorial spread, not a table.
 */
export function TrustStats() {
  return (
    <SectionShell id="about" index={2} phase={0}>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <SectionHead
          index={2}
          eyebrow="About Fireblaze"
          title={
            <>
              The experience behind{" "}
              <span className="fire-text">Fireblaze.</span>
            </>
          }
          lede="Industry-focused learning. Real projects. Meaningful career growth."
          maxWidth="34ch"
        />
        {/* The right column is deliberately empty: the planet is the image. */}
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST_STATS.map((s, i) => (
          <div
            key={s.label}
            className="glass tilt rounded-[20px] p-6 sm:p-7"
            data-reveal
            style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
          >
            <p className="display text-[clamp(2rem,3.6vw,2.7rem)] text-[var(--env-text)]">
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
