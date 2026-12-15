import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { SmartImage } from "@/components/ui/SmartImage";
import {
  COLLEGE_PARTNERS,
  ENGAGEMENTS,
  INDUSTRY_TALKS,
  INDUSTRY_TALKS_COUNT,
  POSTER_EVENTS,
  TECH_LEAGUE,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Events",
  description:
    "The Fireblaze Tech League, industry talks, corporate AI programs and campus engagements — the full record of what Fireblaze runs and where it has trained.",
};

export default function EventsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Events · Tech League"
        title={
          <>
            Build, present, <span className="fire-text">get judged.</span>
          </>
        }
        lede={TECH_LEAGUE.intro}
      />

      <SectionShell id="hackathons" index={2} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          How the Tech League runs
        </h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-4">
          {TECH_LEAGUE.steps.map((s) => (
            <div
              key={s.n}
              className="bg-[color-mix(in_oklab,var(--env-surface)_70%,transparent)] p-7 backdrop-blur-md"
            >
              <span className="label tnum">{s.n}</span>
              <p className="mt-5 text-[15px] font-medium text-[var(--env-text)]">
                {s.title}
              </p>
              <p className="pretty mt-2.5 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                {s.body}
              </p>
            </div>
          ))}
        </div>
        <p className="label mt-4">{TECH_LEAGUE.note}</p>
      </SectionShell>

      <SectionShell index={3} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          Corporate &amp; campus engagements
        </h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-2">
          {ENGAGEMENTS.map((e) => (
            <article
              key={e.title}
              className="bg-[color-mix(in_oklab,var(--env-surface)_64%,transparent)] p-7 backdrop-blur-md"
            >
              <div className="flex items-center gap-3">
                <span className="label !text-[9.5px] rounded-full border border-[var(--env-line)] px-2.5 py-1">
                  {e.kind}
                </span>
                <span className="label !text-[9.5px]">{e.org}</span>
              </div>
              <h3 className="editorial mt-5 text-[18px] text-[var(--env-text)]">
                {e.title}
              </h3>
              <p className="label mt-2.5">{e.meta}</p>
              <p className="pretty mt-4 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                {e.body}
              </p>
            </article>
          ))}
        </div>
      </SectionShell>

      <SectionShell id="talks" index={4} phase={0} className="pt-0">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="editorial text-[24px] text-[var(--env-text)]">
            Industry talks
          </h2>
          <span className="label">{INDUSTRY_TALKS_COUNT} sessions hosted</span>
        </div>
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

      <SectionShell index={5} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          Documented sessions
        </h2>
        <p className="pretty mt-4 max-w-[62ch] text-[14px] leading-relaxed text-[var(--env-text-soft)]">
          Two of the sessions we have hosted, shown from the posters we
          published for them.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {POSTER_EVENTS.map((e) => (
            <article
              key={e.title}
              className="glass tilt flex flex-col overflow-hidden rounded-[var(--radius-lg)]"
            >
              <SmartImage
                assetKey={e.poster}
                sizes="(min-width: 768px) 50vw, 100vw"
                objectPosition="top"
              />
              <div className="flex flex-1 flex-col p-6">
                <p className="label">{e.kind}</p>
                <h3 className="editorial mt-4 text-[19px] text-[var(--env-text)]">
                  {e.title}
                </h3>
                <p className="mt-3 text-[13.5px] font-medium text-[var(--env-text)]">
                  {e.speaker}
                </p>
                <p className="mt-1 text-[12.5px] text-[var(--env-text-soft)]">
                  {e.speakerRole}
                </p>
                <p className="label mt-auto pt-6 !tracking-[0.16em]">
                  {e.meta}
                </p>
              </div>
            </article>
          ))}
        </div>
      </SectionShell>

      <SectionShell index={6} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          Partner colleges
        </h2>
        <div className="fade-x mt-8 overflow-hidden">
          <div className="marquee-track flex w-max gap-3">
            {[...COLLEGE_PARTNERS, ...COLLEGE_PARTNERS].map((c, i) => (
              <span
                key={`${c}-${i}`}
                className="rounded-full border border-[var(--env-line)] px-5 py-2.5 text-[12.5px] text-[var(--env-text-soft)]"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </SectionShell>
    </main>
  );
}
