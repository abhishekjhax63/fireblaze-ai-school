import type { CSSProperties } from "react";
import { Check, Download } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { APP } from "@/lib/content";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 06 — Fireblaze Learn.
 *
 * The Android app, India's Skill Proof Network. Feature set, league ladder and
 * the honest Live / Next / Later roadmap are taken from the official app
 * material; the Skill Passport is labelled as roadmap, not shipped.
 */
export function LearnApp() {
  return (
    <SectionShell id="learn" index={6} phase={2}>
      <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <SectionHead
          index={6}
          eyebrow={`Fireblaze Learn · ${APP.tagline}`}
          title={
            <>
              Don&apos;t just learn skills.{" "}
              <span className="fire-text">Prove them.</span>
            </>
          }
          lede={APP.intro}
        />

        <div className="flex flex-col gap-6" data-reveal>
          <div className="flex items-center gap-5">
            <SmartImage
              assetKey="appQr"
              className="w-[104px] shrink-0 rounded-[var(--radius-md)] border border-[var(--env-line)]"
              sizes="104px"
              compact
            />
            <div>
              <p className="text-[13.5px] font-medium text-[var(--env-text)]">
                Free on Google Play
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                Scan to install, or open the Play Store listing.
              </p>
              <MagneticButton
                href={BRAND.playStore}
                variant="fire"
                size="sm"
                className="mt-3"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                Get the app
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>

      {/* Tab model */}
      <div className="mt-12 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)]" data-reveal>
        <div className="flex flex-wrap">
          {APP.tabs.map((t, i) => (
            <span
              key={t}
              className={
                i === 0
                  ? "flex-1 border-r border-[var(--env-line)] bg-[var(--env-ink)] px-5 py-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--env-ink)]"
                  : "flex-1 border-r border-[var(--env-line)] px-5 py-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--env-text-soft)] last:border-r-0"
              }
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Feature grid */}
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {APP.features.map((f, i) => (
          <div
            key={f.title}
            className="h-full"
            data-reveal
            style={{ "--reveal-delay": `${(i % 3) * 80}ms` } as CSSProperties}
          >
            <GlassCard depth className="flex h-full flex-col p-6">
              <h3 className="editorial text-[17px] text-[var(--env-text)]">
                {f.title}
              </h3>
              <p className="pretty mt-3 flex-1 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                {f.body}
              </p>
            </GlassCard>
          </div>
        ))}
      </div>

      {/* League ladder */}
      <div className="mt-16" data-reveal>
        <p className="label">Weekly leagues · climb one tier at a time</p>
        <div className="fade-x mt-4 overflow-hidden">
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
      </div>

      {/* Roadmap */}
      <div className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-3">
        {[
          { title: "Live in the app", items: APP.live },
          { title: "In development", items: APP.next },
          { title: "Planned", items: APP.later },
        ].map((col, ci) => (
          <div
            key={col.title}
            className="bg-[color-mix(in_oklab,var(--env-surface)_70%,transparent)] p-7 backdrop-blur-md"
            data-reveal
            style={{ "--reveal-delay": `${ci * 90}ms` } as CSSProperties}
          >
            <div className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-molten" />
              <p className="label !text-[10.5px] text-[var(--env-text)]">
                {col.title}
              </p>
            </div>
            <ul className="mt-5 space-y-2.5">
              {col.items.map((it) => (
                <li key={it} className="flex gap-2.5 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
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
  );
}
