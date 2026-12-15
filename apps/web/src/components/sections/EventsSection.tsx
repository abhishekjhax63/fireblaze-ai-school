import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import {
  COLLEGE_PARTNERS,
  ENGAGEMENTS,
  INDUSTRY_TALKS,
  INDUSTRY_TALKS_COUNT,
  POSTER_EVENTS,
  TECH_LEAGUE,
} from "@/lib/content";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 09 — Events, the Tech League and industry engagements.
 *
 * The Tech League format, the guest lectures and every corporate and campus
 * engagement are the published records; dates and organisers are as reported.
 */
export function EventsSection() {
  return (
    <SectionShell id="events" index={9} phase={3}>
      <SectionHead
        index={9}
        eyebrow="Events · Tech League"
        title={
          <>
            Where the work <span className="fire-text">gets judged.</span>
          </>
        }
        lede={TECH_LEAGUE.intro}
      />

      {/* Tech League format */}
      <div className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-4">
        {TECH_LEAGUE.steps.map((s, i) => (
          <div
            key={s.n}
            className="bg-[color-mix(in_oklab,var(--env-surface)_70%,transparent)] p-7 backdrop-blur-md"
            data-reveal
            style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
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

      {/* Engagements */}
      <div className="mt-16 flex flex-wrap items-end justify-between gap-6">
        <h3 className="editorial text-[24px] text-[var(--env-text)]">
          Corporate &amp; campus engagements
        </h3>
        <MagneticButton href="/events" variant="outline" size="sm">
          All events
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </MagneticButton>
      </div>

      <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-2">
        {ENGAGEMENTS.map((e, i) => (
          <article
            key={e.title}
            className="bg-[color-mix(in_oklab,var(--env-surface)_64%,transparent)] p-7 backdrop-blur-md"
            data-reveal
            style={{ "--reveal-delay": `${(i % 2) * 80}ms` } as CSSProperties}
          >
            <div className="flex items-center gap-3">
              <span className="label !text-[9.5px] rounded-full border border-[var(--env-line)] px-2.5 py-1">
                {e.kind}
              </span>
              <span className="label !text-[9.5px]">{e.org}</span>
            </div>
            <h4 className="editorial mt-5 text-[18px] text-[var(--env-text)]">
              {e.title}
            </h4>
            <p className="label mt-2.5">{e.meta}</p>
            <p className="pretty mt-4 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
              {e.body}
            </p>
          </article>
        ))}
      </div>

      {/* Industry talks */}
      <div className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="editorial text-[24px] text-[var(--env-text)]">
            Industry talks
          </h3>
          <span className="label">{INDUSTRY_TALKS_COUNT} sessions hosted</span>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {INDUSTRY_TALKS.map((t, i) => (
            <div
              key={t.title}
              className="h-full"
              data-reveal
              style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
            >
              <div className="glass flex h-full flex-col rounded-[var(--radius-lg)] p-6">
                <p className="label">{t.title}</p>
                <p className="editorial mt-auto pt-8 text-[18px] text-[var(--env-text)]">
                  {t.guest}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                  {t.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sessions documented by the event posters */}
      <div className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="editorial text-[24px] text-[var(--env-text)]">
            Recent sessions
          </h3>
          <span className="label">Shown as promoted on the event posters</span>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {POSTER_EVENTS.map((e, i) => (
            <article
              key={e.title}
              className="glass flex flex-col overflow-hidden rounded-[var(--radius-lg)]"
              data-reveal
              style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
            >
              <SmartImage
                assetKey={e.poster}
                className="border-b border-[var(--env-line)]"
                sizes="(min-width: 768px) 46vw, 92vw"
                objectPosition="top"
              />
              <div className="flex flex-1 flex-col p-6">
                <span className="label !text-[9.5px]">{e.kind}</span>
                <h4 className="editorial mt-4 text-[18px] text-[var(--env-text)]">
                  {e.title}
                </h4>
                <p className="label mt-2.5">{e.meta}</p>
                <p className="editorial mt-auto pt-6 text-[15px] text-[var(--env-text)]">
                  {e.speaker}
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                  {e.speakerRole}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Partner colleges rail */}
      <div className="fade-x mt-14 overflow-hidden" data-reveal>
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
  );
}
