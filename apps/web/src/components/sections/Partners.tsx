import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { COLLEGE_PARTNERS, HIRING_COMPANIES } from "@/lib/content";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 10 — Partnerships.
 *
 * MOU-based college collaboration on one side, the hiring network on the
 * other. Names are the verified partner and hiring lists.
 */
export function Partners() {
  return (
    <SectionShell id="partners" index={10} phase={3}>
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <SectionHead
          index={10}
          eyebrow="Partnerships"
          title={
            <>
              The colleges and companies <span className="fire-text">we build with.</span>
            </>
          }
          lede="MOU-based vocational training for colleges, faculty development, capstone demo days and NASSCOM co-branded certificates — alongside a hiring network that reads a portfolio, not a resume."
        />

        <div className="grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)]" data-reveal>
          {COLLEGE_PARTNERS.map((c) => (
            <div
              key={c}
              className="flex items-center justify-between gap-6 bg-[color-mix(in_oklab,var(--env-surface)_68%,transparent)] px-7 py-5 backdrop-blur-md"
            >
              <span className="text-[14px] text-[var(--env-text)]">{c}</span>
              <span className="label !text-[9.5px]">Partner college</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16" data-reveal>
        <p className="label">Hiring network</p>
        <div className="fade-x mt-4 overflow-hidden">
          <div className="marquee-track flex w-max gap-3">
            {[...HIRING_COMPANIES, ...HIRING_COMPANIES].map((c, i) => (
              <span
                key={`${c}-${i}`}
                className="flex items-center gap-3 rounded-full border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_50%,transparent)] px-5 py-3 backdrop-blur-md"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-molten" />
                <span className="text-[13px] text-[var(--env-text)]">{c}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-14 flex flex-wrap items-center gap-4" data-reveal>
        <MagneticButton href="/about#partners" variant="fire">
          Partner with Fireblaze
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </MagneticButton>
        <a
          href="mailto:info@fireblazeaischool.in"
          className="text-[13px] text-[var(--env-text-soft)] underline decoration-[var(--env-line)] underline-offset-4 transition-colors hover:text-[var(--env-text)]"
        >
          info@fireblazeaischool.in
        </a>
      </div>
    </SectionShell>
  );
}
