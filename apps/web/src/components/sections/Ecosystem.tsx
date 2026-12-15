import type { CSSProperties } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { ECOSYSTEM } from "@/lib/content";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 03 — Ecosystem.
 *
 * The four audiences Fireblaze actually serves. Written as a level field of
 * glass cards so none of them reads as the "main" one.
 */
export function Ecosystem() {
  return (
    <SectionShell id="ecosystem" index={3} phase={1}>
      <SectionHead
        index={3}
        eyebrow="One ecosystem"
        title={
          <>
            Four audiences, <span className="fire-text">one engine.</span>
          </>
        }
        lede="The same curriculum, mentors and placement network serve students, working teams, partner colleges and the companies doing the hiring."
      />

      <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {ECOSYSTEM.map((item, i) => (
          <div
            key={item.key}
            className="h-full"
            data-reveal
            style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}
          >
            <GlassCard depth className="flex h-full flex-col p-7">
              <span className="label tnum">{`0${i + 1}`}</span>
              <h3 className="editorial mt-6 text-[22px] text-[var(--env-text)]">
                {item.title}
              </h3>
              <p className="pretty mt-4 flex-1 text-[13.5px] leading-relaxed text-[var(--env-text-soft)]">
                {item.body}
              </p>
              <p className="label mt-7 border-t border-[var(--env-line)] pt-4">
                {item.stat}
              </p>
            </GlassCard>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
