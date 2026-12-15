import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { APP, CAMPUSX, INDUSTRY_TALKS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Community",
  description:
    "The Fireblaze AI community: leaderboards by city and college, squads, hackathons, ideathons and industry talks — 5,000+ members across Nagpur and Maharashtra.",
};

const PILLARS = [
  {
    t: "Leaderboards, filtered",
    b: "See where you stand among everyone, in your city, or in your own college.",
  },
  {
    t: "Squads and practice",
    b: "Work the practice path solo or with a squad, and compare accepted answers in the community forum.",
  },
  {
    t: "Hackathons & ideathons",
    b: "Filter events by city and mode, many of them hosted by Campus Ambassadors on their own campus.",
  },
  {
    t: "Industry access",
    b: "Fireside chats and guest lectures with practitioners from TCS, Diggibyte, Smallcase and more.",
  },
];

export default function CommunityPage() {
  return (
    <main>
      <PageHero
        eyebrow="Community"
        title={
          <>
            A community that <span className="fire-text">answers back.</span>
          </>
        }
        lede="5,000+ AI community members across Nagpur and Maharashtra, meeting inside the Fireblaze Learn app and on partner campuses."
      >
        <MagneticButton href="/fireblaze-learn" variant="fire">
          Open the Fireblaze Learn app
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </MagneticButton>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="grid gap-5 md:grid-cols-2">
          {PILLARS.map((p) => (
            <GlassCard key={p.t} depth className="flex h-full flex-col p-7">
              <h2 className="editorial text-[19px] text-[var(--env-text)]">{p.t}</h2>
              <p className="pretty mt-3 text-[13.5px] leading-relaxed text-[var(--env-text-soft)]">
                {p.b}
              </p>
            </GlassCard>
          ))}
        </div>
      </SectionShell>

      <SectionShell index={3} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          Live in the app today
        </h2>
        <ul className="mt-8 grid gap-x-10 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {APP.live.map((it) => (
            <li
              key={it}
              className="flex gap-2.5 text-[13.5px] leading-relaxed text-[var(--env-text-soft)]"
            >
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-molten" strokeWidth={2} />
              {it}
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell index={4} phase={0} className="pt-0">
        <div className="rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_60%,transparent)] p-8 backdrop-blur-md">
          <p className="label">CampusX</p>
          <h2 className="editorial mt-4 text-[22px] text-[var(--env-text)]">
            Lead the community on your campus.
          </h2>
          <p className="pretty mt-4 max-w-[64ch] text-[13.5px] leading-relaxed text-[var(--env-text-soft)]">
            {CAMPUSX.intro}
          </p>
          <MagneticButton href="/campusx" variant="outline" className="mt-7">
            Become a Campus Ambassador
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
        </div>
      </SectionShell>

      <SectionShell index={5} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          Recent sessions
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {INDUSTRY_TALKS.map((t) => (
            <div
              key={t.title}
              className="glass flex flex-col rounded-[var(--radius-lg)] p-6"
            >
              <p className="label">{t.title}</p>
              <p className="editorial mt-auto pt-8 text-[18px] text-[var(--env-text)]">
                {t.guest}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                {t.role}
              </p>
            </div>
          ))}
        </div>
      </SectionShell>
    </main>
  );
}
