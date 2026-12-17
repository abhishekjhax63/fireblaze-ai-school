import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { CENTERS } from "@/lib/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionShell } from "./SectionShell";

const reveal = (ms: number) =>
  ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

/**
 * 15 — The Next Sunrise.
 *
 * The journey closes as the sun comes back: the deep-midnight glass lifts, a
 * warm flare rises off the bottom centre where station 14 aims the terminator,
 * and the final line lands on a lit horizon. One headline, two glass actions,
 * and the three real centres with their published numbers.
 */
export function FinalCta() {
  return (
    <SectionShell id="start" index={15} phase={4} className="overflow-hidden pb-36">
      {/* Sunrise flare + horizon glow, behind the copy. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[52vh] overflow-hidden"
      >
        <div className="sunrise-flare absolute bottom-[-40%] left-1/2 h-[130%] w-[170%] -translate-x-1/2 rounded-[50%]" />
        <div className="sunrise-horizon absolute inset-x-0 bottom-0 h-px" />
      </div>

      <div className="relative flex flex-col items-center text-center">
        <div data-reveal>
          <SectionLabel>{BRAND.tagline.toUpperCase()}</SectionLabel>
        </div>

        <h2
          className="display mt-8 max-w-[15ch] text-[clamp(2.4rem,6.8vw,5.4rem)] text-[var(--env-text)]"
          data-reveal="mask"
          style={reveal(80)}
        >
          <span className="mask-inner">
            The future is <span className="fire-text">yours to build.</span>
          </span>
        </h2>

        <p
          className="pretty mt-7 max-w-[56ch] text-[15.5px] leading-relaxed text-[var(--env-text-soft)]"
          data-reveal
          style={reveal(160)}
        >
          Attend a free demo class at any of our three Nagpur centres or live
          online, meet the mentors, and see the work before you enrol.
        </p>

        <div
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
          data-reveal
          style={reveal(240)}
        >
          <MagneticButton href="/contact" variant="glass" size="lg">
            Book a free demo class
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
          <MagneticButton
            href={BRAND.playStore}
            external
            variant="orbital"
            size="lg"
          >
            Download Fireblaze Learn
            <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
          </MagneticButton>
        </div>

        <div
          className="glass-deep mt-16 w-full rounded-[var(--radius-xl)] p-3"
          data-reveal
          style={reveal(320)}
        >
          <div className="grid divide-y divide-[var(--env-line)] text-left lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {CENTERS.map((c) => (
              <div key={c.name} className="p-7">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[15px] font-medium text-[var(--env-text)]">
                    {c.name}
                  </p>
                  <span className="label !text-[9.5px]">{c.role}</span>
                </div>
                <a
                  href={`tel:${c.phone.replace(/\s/g, "")}`}
                  className="tnum mt-4 block text-[14px] text-[var(--env-text)] underline decoration-[var(--env-line)] underline-offset-4 transition-colors hover:decoration-molten"
                >
                  {c.phone}
                </a>
                <p className="label mt-3">{c.hours}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="label mt-10">
          {BRAND.name} · {BRAND.city}, {BRAND.state} · Est. {BRAND.foundedYear}
        </p>
      </div>
    </SectionShell>
  );
}
