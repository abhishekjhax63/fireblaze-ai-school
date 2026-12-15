"use client";

import { useState } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { FAQ, FAQ_GROUPS } from "@/lib/content";
import { cn } from "@/lib/utils";
import { SectionHead, SectionShell } from "./SectionShell";

const GROUPS = ["All", ...FAQ_GROUPS] as const;
type Group = (typeof GROUPS)[number];

/**
 * 13 — FAQ.
 *
 * Twelve verified questions, filtered by group. The group control resets the
 * accordion so the first answer of a new group is the one that opens.
 */
export function FaqSection() {
  const [group, setGroup] = useState<Group>("All");
  const items = group === "All" ? FAQ : FAQ.filter((f) => f.group === group);

  return (
    <SectionShell id="faq" index={13} phase={4}>
      <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
        <SectionHead
          index={13}
          eyebrow="FAQ"
          title={
            <>
              Questions, <span className="fire-text">answered plainly.</span>
            </>
          }
          lede="Fees, eligibility, modes and outcomes — stated without marketing language."
        />

        <div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ groups">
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
