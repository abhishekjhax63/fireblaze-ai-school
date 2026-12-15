import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { CAMPUSX } from "@/lib/content";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "CampusX",
  description:
    "CampusX is the Fireblaze Campus Ambassador program: represent Fireblaze on your campus, host workshops, hackathons and ideathons, and earn XP and rewards through the Fireblaze Learn app.",
};

export default function CampusXPage() {
  return (
    <main>
      <PageHero
        eyebrow="CampusX · Ambassadors"
        title={
          <>
            Run the fire <span className="fire-text">on your campus.</span>
          </>
        }
        lede={CAMPUSX.intro}
      >
        <div className="flex flex-wrap gap-3">
          <MagneticButton href="/fireblaze-learn" variant="fire">
            Apply in the app
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
          <MagneticButton href={`mailto:${CONTACT.community}`} external variant="outline">
            {CONTACT.community}
          </MagneticButton>
        </div>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          What ambassadors do
        </h2>
        <ul className="mt-8 grid gap-x-10 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {CAMPUSX.points.map((p) => (
            <li
              key={p}
              className="flex gap-2.5 text-[13.5px] leading-relaxed text-[var(--env-text-soft)]"
            >
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-molten" strokeWidth={2} />
              {p}
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell index={3} phase={0} className="pt-0">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="editorial text-[24px] text-[var(--env-text)]">
            Ambassador dashboard
          </h2>
          <span className="label !text-[9.5px] rounded-full border border-[var(--env-line)] px-3 py-1">
            Proposed for this redesign
          </span>
        </div>
        <p className="pretty mt-4 max-w-[70ch] text-[13px] leading-relaxed text-[var(--env-text-soft)]">
          {CAMPUSX.proposedNote}
        </p>

        <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] sm:grid-cols-2 lg:grid-cols-3">
          {CAMPUSX.proposedDashboard.map((d) => (
            <div
              key={d.n}
              className="bg-[color-mix(in_oklab,var(--env-surface)_68%,transparent)] p-6 backdrop-blur-md"
            >
              <span className="label tnum">{d.n}</span>
              <p className="mt-4 text-[14px] font-medium text-[var(--env-text)]">
                {d.title}
              </p>
              <p className="pretty mt-2 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                {d.body}
              </p>
            </div>
          ))}
        </div>
      </SectionShell>

      <SectionShell index={4} phase={0} className="pt-0">
        <div className="rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_60%,transparent)] p-8 backdrop-blur-md">
          <h2 className="editorial text-[22px] text-[var(--env-text)]">
            Running a formal college partnership?
          </h2>
          <p className="pretty mt-4 max-w-[64ch] text-[13.5px] leading-relaxed text-[var(--env-text-soft)]">
            MOU-based cohort training, faculty development and capstone demo days run
            through a separate route to the student ambassador program. Write to{" "}
            <a
              href={`mailto:${CONTACT.community}`}
              className="text-[var(--env-text)] underline decoration-[var(--env-line)] underline-offset-4"
            >
              {CONTACT.community}
            </a>
            .
          </p>
        </div>
      </SectionShell>
    </main>
  );
}
