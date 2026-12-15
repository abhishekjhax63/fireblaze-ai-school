import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { CENTERS } from "@/lib/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionShell } from "./SectionShell";

/**
 * 14 — Final CTA.
 *
 * The closing frame, on the obsidian phase. One headline, two actions, and the
 * three real centres with their published phone numbers.
 */
export function FinalCta() {
  return (
    <SectionShell id="start" index={14} phase={4} className="pb-36">
      <div className="flex flex-col items-center text-center">
        <div data-reveal>
          <SectionLabel>{BRAND.tagline.toUpperCase()}</SectionLabel>
        </div>

        <h2
          className="display mt-8 max-w-[15ch] text-[clamp(2.4rem,6.8vw,5.4rem)] text-[var(--env-text)]"
          data-reveal="mask"
          style={{ "--reveal-delay": "80ms" } as CSSProperties}
        >
          Your career in AI{" "}
          <span className="fire-text">starts with one class.</span>
        </h2>

        <p
          className="pretty mt-7 max-w-[56ch] text-[15.5px] leading-relaxed text-[var(--env-text-soft)]"
          data-reveal
          style={{ "--reveal-delay": "160ms" } as CSSProperties}
        >
          Attend a free demo class at any of our three Nagpur centres or live online,
          meet the mentors, and see the work before you enrol.
        </p>

        <div
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
          data-reveal
          style={{ "--reveal-delay": "240ms" } as CSSProperties}
        >
          <MagneticButton href="/contact" variant="fire" size="lg">
            Book a free demo class
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
          <MagneticButton
            href={BRAND.playStore}
            external
            variant="outline"
            size="lg"
          >
            Download Fireblaze Learn
          </MagneticButton>
        </div>

        <div className="mt-16 grid w-full gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] text-left lg:grid-cols-3">
          {CENTERS.map((c, i) => (
            <div
              key={c.name}
              className="bg-[color-mix(in_oklab,var(--env-surface)_70%,transparent)] p-7 backdrop-blur-md"
              data-reveal
              style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
            >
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

        <p className="label mt-10">
          {BRAND.name} · {BRAND.city}, {BRAND.state} · Est. {BRAND.foundedYear}
        </p>
      </div>
    </SectionShell>
  );
}
