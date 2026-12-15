import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  SELF_PACED_COURSES,
  SELF_PACED_INCLUDES,
  SELF_PACED_PRICE,
} from "@/lib/self-paced";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 11 — Self-paced courses.
 *
 * The short, non-cohort route. Price is the current offer, with the list price
 * shown struck through, all inclusive of 18% GST.
 */
export function SelfPaced() {
  return (
    <SectionShell id="self-paced" index={11} phase={3}>
      <SectionHead
        index={11}
        eyebrow="Self-paced courses"
        title={
          <>
            One skill, <span className="fire-text">at your own pace.</span>
          </>
        }
        lede="Short, focused courses with no live classes and no placement assistance — for when you need to learn one specific thing, on your own schedule."
      />

      <div className="mt-10 flex flex-wrap items-baseline gap-x-6 gap-y-2" data-reveal>
        <span className="display text-[clamp(2rem,4.4vw,2.8rem)] text-[var(--env-text)]">
          {SELF_PACED_PRICE.offer}
        </span>
        <span className="tnum text-[15px] text-[var(--env-text-soft)] line-through">
          {SELF_PACED_PRICE.list}
        </span>
        <span className="label">{SELF_PACED_PRICE.note}</span>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {SELF_PACED_COURSES.map((c, i) => (
          <div
            key={c.slug}
            className="h-full"
            data-reveal
            style={{ "--reveal-delay": `${(i % 3) * 80}ms` } as CSSProperties}
          >
            <GlassCard depth className="flex h-full flex-col p-6">
              <div className="flex items-center justify-between gap-4">
                <span className="label">{c.category}</span>
                <span className="tnum font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--env-text-soft)]">
                  {c.lessons} lessons
                </span>
              </div>
              <h3 className="editorial mt-5 text-[17px] text-[var(--env-text)]">
                {c.name}
              </h3>
              <p className="pretty mt-3 flex-1 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                {c.blurb}
              </p>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {c.covers.slice(0, 4).map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[var(--env-line)] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--env-text-soft)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <p className="label mt-5 border-t border-[var(--env-line)] pt-4">
                {c.level}
              </p>
            </GlassCard>
          </div>
        ))}

        {/* Includes + CTA tile */}
        <div className="h-full" data-reveal>
          <div className="flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_60%,transparent)] p-6 backdrop-blur-md">
            <p className="label">Every course includes</p>
            <ul className="mt-5 space-y-2.5">
              {SELF_PACED_INCLUDES.map((it) => (
                <li
                  key={it}
                  className="text-[12.5px] leading-relaxed text-[var(--env-text-soft)]"
                >
                  {it}
                </li>
              ))}
            </ul>
            <MagneticButton
              href="/self-paced"
              variant="outline"
              size="sm"
              className="mt-auto self-start"
            >
              Browse self-paced
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </MagneticButton>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
