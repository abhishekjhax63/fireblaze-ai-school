"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export type AccordionItem = { q: string; a: string; meta?: string };

/**
 * Minimal accordion with a true height transition (grid-template-rows 0fr→1fr)
 * rather than a max-height guess, so long answers never clip.
 */
export function Accordion({
  items,
  className,
  defaultOpen = 0,
}: {
  items: AccordionItem[];
  className?: string;
  defaultOpen?: number | null;
}) {
  const [open, setOpen] = useState<number | null>(defaultOpen);

  return (
    <div className={cn("divide-y divide-[var(--env-line)]", className)}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className="group">
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-6 py-5 text-left"
              >
                <span
                  className={cn(
                    "max-w-[46ch] text-[15px] font-medium leading-snug tracking-[-0.015em] transition-colors duration-300",
                    isOpen
                      ? "text-[var(--env-text)]"
                      : "text-[var(--env-text-soft)] group-hover:text-[var(--env-text)]",
                  )}
                >
                  {item.q}
                </span>
                <span
                  className={cn(
                    "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all duration-500 [transition-timing-function:var(--ease-cine)]",
                    isOpen
                      ? "rotate-[135deg] border-molten bg-molten text-white"
                      : "border-[var(--env-line)] text-[var(--env-text-soft)] group-hover:border-[var(--env-text)] group-hover:text-[var(--env-text)]",
                  )}
                  aria-hidden
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </button>
            </h3>

            <div
              className="grid transition-[grid-template-rows] duration-[600ms] [transition-timing-function:var(--ease-cine)]"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <div
                  className={cn(
                    "pb-6 pr-10 text-[13.5px] leading-relaxed text-[var(--env-text-soft)] transition-opacity duration-500",
                    isOpen ? "opacity-100" : "opacity-0",
                  )}
                >
                  {item.meta && <span className="label mb-2 block">{item.meta}</span>}
                  <p className="pretty max-w-[62ch]">{item.a}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
