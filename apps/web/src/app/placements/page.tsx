import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { HIRING_COMPANIES, PLACEMENT } from "@/lib/content";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Placements",
  description:
    "Fireblaze placement assistance: structured interview preparation, internship routes and a hiring partner network — with outcomes published only after verification and no placement guarantee.",
};

export default function PlacementsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Placements"
        title={
          <>
            Assistance you can <span className="fire-text">audit.</span>
          </>
        }
        lede="Career preparation is built into the program from month one, not appended at the end. Here is exactly what is provided, and what is not promised."
      >
        <div className="flex flex-wrap gap-3">
          <MagneticButton href="/contact" variant="fire">
            Talk to the placement team
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
          <MagneticButton
            href={`mailto:${CONTACT.placementTeam}`}
            external
            variant="outline"
          >
            {CONTACT.placementTeam}
          </MagneticButton>
        </div>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-4">
          {PLACEMENT.stats.map((s) => (
            <div
              key={s.label}
              className="bg-[color-mix(in_oklab,var(--env-surface)_72%,transparent)] p-7 backdrop-blur-md"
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
      </SectionShell>

      <SectionShell index={3} phase={0} className="pt-0">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <h2 className="editorial text-[24px] text-[var(--env-text)]">
              What is provided
            </h2>
            <ul className="mt-6 space-y-4">
              {PLACEMENT.bullets.map((b) => (
                <li
                  key={b}
                  className="flex gap-3 text-[14px] leading-relaxed text-[var(--env-text)]"
                >
                  <span className="mt-1.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-[var(--env-line)]">
                    <Check className="h-2.5 w-2.5 text-molten" strokeWidth={3} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
            <p className="mt-8 border-l-2 border-molten pl-4 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
              {PLACEMENT.disclaimer}
            </p>
          </div>

          <div>
            <h2 className="editorial text-[24px] text-[var(--env-text)]">
              Hiring network
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)]">
              {HIRING_COMPANIES.map((c) => (
                <div
                  key={c}
                  className="bg-[color-mix(in_oklab,var(--env-surface)_66%,transparent)] px-5 py-4 text-[13.5px] text-[var(--env-text)] backdrop-blur-md"
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionShell>
    </main>
  );
}
