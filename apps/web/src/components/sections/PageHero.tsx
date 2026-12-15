import type { ReactNode } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionShell } from "./SectionShell";

/**
 * Compact hero for inner pages.
 *
 * Uses the same SectionShell contract as the homepage so the persistent globe,
 * environment phase and reveal engine keep working on every route — the phase
 * is pinned to 0 so inner pages always open on porcelain and stay legible.
 */
export function PageHero({
  eyebrow,
  title,
  lede,
  children,
  id,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  id?: string;
}) {
  return (
    <SectionShell
      id={id}
      index={1}
      phase={0}
      className="pt-36 pb-14 sm:pt-44 sm:pb-16"
      containerClassName="max-w-[1240px]"
    >
      <div className="max-w-[62rem]">
        <SectionLabel>{eyebrow}</SectionLabel>
        <h1 className="display mt-6 text-[clamp(2.1rem,5.4vw,3.9rem)] text-[var(--env-text)]">
          {title}
        </h1>
        {lede && (
          <p className="pretty mt-6 max-w-[62ch] text-[15.5px] leading-relaxed text-[var(--env-text-soft)]">
            {lede}
          </p>
        )}
        {children && <div className="mt-9">{children}</div>}
      </div>
    </SectionShell>
  );
}
