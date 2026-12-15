import type { Metadata } from "next";
import { Check, Download } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { BRAND } from "@/lib/brand";
import { APP } from "@/lib/content";

export const metadata: Metadata = {
  title: "Fireblaze Learn",
  description:
    "Fireblaze Learn is a free Android app — India's Skill Proof Network. Courses, daily challenges, XP and streaks, weekly leagues, leaderboards, hackathons and a career hub.",
};

export default function FireblazeLearnPage() {
  return (
    <main>
      <PageHero
        eyebrow={`Fireblaze Learn · ${APP.tagline}`}
        title={
          <>
            Don&apos;t just learn skills.{" "}
            <span className="fire-text">Prove them.</span>
          </>
        }
        lede={APP.intro}
      >
        <div className="flex flex-wrap items-center gap-3">
          {APP.facts.map((f) => (
            <span
              key={f}
              className="label !text-[9.5px] rounded-full border border-[var(--env-line)] px-3 py-1.5"
            >
              {f}
            </span>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <SmartImage
            assetKey="appQr"
            className="w-[112px] shrink-0 rounded-[var(--radius-md)] border border-[var(--env-line)]"
            sizes="112px"
            compact
          />
          <MagneticButton href={BRAND.playStore} variant="fire" size="lg">
            <Download className="h-4 w-4" strokeWidth={1.75} />
            Get it on Google Play
          </MagneticButton>
        </div>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="flex flex-wrap gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)]">
          {APP.tabs.map((t, i) => (
            <span
              key={t}
              className={
                i === 0
                  ? "flex-1 bg-[var(--env-ink)] px-5 py-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--env-ink)]"
                  : "flex-1 bg-[color-mix(in_oklab,var(--env-surface)_60%,transparent)] px-5 py-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--env-text-soft)] backdrop-blur-md"
              }
            >
              {t}
            </span>
          ))}
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {APP.features.map((f) => (
            <GlassCard key={f.title} depth className="flex h-full flex-col p-6">
              <h2 className="editorial text-[17px] text-[var(--env-text)]">
                {f.title}
              </h2>
              <p className="pretty mt-3 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                {f.body}
              </p>
            </GlassCard>
          ))}
        </div>
      </SectionShell>

      <SectionShell index={3} phase={0} className="pt-0">
        <p className="label">Weekly leagues · climb one tier at a time</p>
        <div className="fade-x mt-5 overflow-hidden">
          <div className="marquee-track flex w-max gap-3">
            {[...APP.leagues, ...APP.leagues].map((l, i) => (
              <span
                key={`${l}-${i}`}
                className="flex items-center gap-3 rounded-full border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_55%,transparent)] px-5 py-2.5 backdrop-blur-md"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-molten" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--env-text)]">
                  {l}
                </span>
              </span>
            ))}
          </div>
        </div>
      </SectionShell>

      <SectionShell index={4} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">Roadmap</h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-3">
          {[
            { title: "Live in the app", items: APP.live },
            { title: "In development", items: APP.next },
            { title: "Planned", items: APP.later },
          ].map((col) => (
            <div
              key={col.title}
              className="bg-[color-mix(in_oklab,var(--env-surface)_70%,transparent)] p-7 backdrop-blur-md"
            >
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-molten" />
                <p className="label !text-[10.5px] text-[var(--env-text)]">
                  {col.title}
                </p>
              </div>
              <ul className="mt-5 space-y-2.5">
                {col.items.map((it) => (
                  <li
                    key={it}
                    className="flex gap-2.5 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-molten" strokeWidth={2} />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-[70ch] text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
          <span className="text-[var(--env-text)]">Skill Passport.</span>{" "}
          {APP.skillPassport}
        </p>
      </SectionShell>
    </main>
  );
}
