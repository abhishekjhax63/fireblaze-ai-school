"use client";

import { useState } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { FAQ, FAQ_GROUPS } from "@/lib/content";
import { cn } from "@/lib/utils";
import { SectionHead, SectionShell } from "./SectionShell";

const GROUPS = ["All", ...FAQ_GROUPS] as const;
type Group = (typeof GROUPS)[number];

/**
 * 14 — FAQ · the deep-ember turn of the journey.
 *
 * Split so the two elements never touch: the left two-fifths are deliberately
 * left empty for the ivory-and-orange Earth that station 13's camera aims
 * there, and every word of the section lives inside a frosted cream glass panel
 * on the right. Questions, filters and answers therefore sit on a readable
 * surface rather than over the planet itself.
 */
export function FaqSection() {
  const [group, setGroup] = useState<Group>("All");
  const items = group === "All" ? FAQ : FAQ.filter((f) => f.group === group);

  return (
    <SectionShell
      id="faq"
      index={14}
      phase={4}
      containerClassName="max-w-[1520px]"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
        {/* Reserved for the night Earth — intentionally empty. */}
        <div className="hidden lg:block" aria-hidden />

        <div className="glass-deep rounded-[var(--radius-xl)] p-6 sm:p-9 lg:p-11">
          <SectionHead
            index={14}
            eyebrow="FAQ"
            title={
              <>
                Questions, <span className="fire-text">answered plainly.</span>
              </>
            }
            lede="Fees, eligibility, modes and outcomes — stated without marketing language."
            maxWidth="46ch"
          />

          <div
            className="mt-8 flex flex-wrap gap-2"
            role="tablist"
            aria-label="FAQ groups"
          >
            {GROUPS.map((g) => {
              const active = g === group;
              return (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGroup(g)}
                  className={cn(
                    "rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300",
                    active
                      ? "border-molten bg-molten text-white"
                      : "border-[var(--env-line)] text-[var(--env-text-soft)] hover:border-[var(--env-text)] hover:text-[var(--env-text)]",
                  )}
                >
                  {g}
                </button>
              );
            })}
          </div>

          <Accordion
            key={group}
            items={items}
            defaultOpen={0}
            className="mt-8 border-t border-[var(--env-line)]"
          />
        </div>
      </div>
    </SectionShell>
  );
}
