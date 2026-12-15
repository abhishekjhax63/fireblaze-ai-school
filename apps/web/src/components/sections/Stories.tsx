import type { CSSProperties } from "react";
import { SmartImage } from "@/components/ui/SmartImage";
import type { AssetKey } from "@/lib/assets";
import { SectionHead, SectionShell } from "./SectionShell";

const STORY_SLOTS: AssetKey[] = [
  "testimonialA",
  "testimonialB",
  "testimonialC",
  "testimonialD",
  "testimonialE",
];

/**
 * 12 — Student stories.
 *
 * Deliberately not fabricated. No consented testimonials exist in the source
 * material, so the strip presents the portrait slots honestly and states the
 * consent rule, rather than inventing names, quotes or outcomes.
 */
export function Stories() {
  return (
    <SectionShell id="stories" index={12} phase={4}>
      <SectionHead
        index={12}
        eyebrow="Student stories"
        title={
          <>
            Proof, <span className="fire-text">in their own words.</span>
          </>
        }
        lede="Alumni stories are being collected for this redesign. Every portrait and quote is published only with written consent and a verifiable outcome, so this strip fills as the real ones arrive."
      />

      <div className="no-bar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2">
        {STORY_SLOTS.map((key, i) => (
          <figure
            key={key}
            className="w-[240px] shrink-0 snap-start sm:w-[268px]"
            data-reveal
            style={{ "--reveal-delay": `${i * 70}ms` } as CSSProperties}
          >
            <SmartImage
              assetKey={key}
              className="rounded-[var(--radius-lg)] border border-[var(--env-line)]"
              sizes="268px"
            />
            <figcaption className="mt-4 flex items-center justify-between">
              <span className="label tnum">{`0${i + 1}`}</span>
              <span className="label !text-[9.5px]">Awaiting consent</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </SectionShell>
  );
}
