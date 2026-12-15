import type { Metadata } from "next";
import { ProgramExplorer } from "@/components/programs/ProgramExplorer";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";

export const metadata: Metadata = {
  title: "Career Programs",
  description:
    "Eight career programs at Fireblaze AI School: data science, AI-powered data analytics, full stack development in MERN, Python and ASP.NET, forward deployment engineering and AI marketing.",
};

const HIGHLIGHTS = [
  { k: "Modes", v: "Nagpur classroom · Live online" },
  { k: "Durations", v: "3 to 6 months" },
  { k: "Flagship", v: "PGP · Data Science & GenAI" },
  { k: "Fees from", v: "₹55,000 incl. GST" },
];

export default function ProgramsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Career programs"
        title={
          <>
            Eight programs. <span className="fire-text">One standard.</span>
          </>
        }
        lede="Data, AI, full stack development and marketing, taught by practitioners. Every program ends in a real build and carries placement assistance for eligible learners."
      >
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-4">
          {HIGHLIGHTS.map((h) => (
            <div
              key={h.k}
              className="bg-[color-mix(in_oklab,var(--env-surface)_70%,transparent)] p-5 backdrop-blur-md"
            >
              <p className="label">{h.k}</p>
              <p className="mt-2 text-[13.5px] text-[var(--env-text)]">{h.v}</p>
            </div>
          ))}
        </div>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <ProgramExplorer />
      </SectionShell>
    </main>
  );
}
