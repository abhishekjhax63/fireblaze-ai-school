"use client";

import { useSyncExternalStore } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { sceneStore } from "@/lib/scene-store";
import { scrollToTarget } from "@/lib/lenis";
import { menuStore } from "@/lib/ui";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The section counter, exactly as in the reference: a small light plate in the
 * bottom-left reading "01 / 14" with stacked previous/next controls that glide
 * to the neighbouring section.
 */
export default function SectionIndicator() {
  const { section, total } = useSyncExternalStore(
    sceneStore.subscribe,
    sceneStore.get,
    sceneStore.server,
  );
  const menuOpen = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.get,
    menuStore.server,
  );

  if (total <= 1) return null;

  const go = (dir: -1 | 1) => {
    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-section]"),
    );
    const next = Math.min(els.length - 1, Math.max(0, section + dir));
    const el = els[next];
    if (el) scrollToTarget(el);
  };

  return (
    <div
      className={cn(
        "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-50 transition-all duration-500 [transition-timing-function:var(--ease-cine)] sm:bottom-6 sm:left-7",
        menuOpen
          ? "pointer-events-none translate-y-3 opacity-0"
          : "opacity-100",
      )}
    >
      <div className="flex items-center gap-3 rounded-[16px] border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_78%,transparent)] py-2 pl-3.5 pr-2 backdrop-blur-xl">
        <span className="tnum font-mono text-[11px] tracking-[0.16em] text-[var(--env-text)]">
          {pad(section + 1)}
          <span className="mx-1 text-[var(--env-text-soft)]">/</span>
          {pad(total)}
        </span>

        <span className="h-5 w-px bg-[var(--env-line)]" />

        <span className="flex flex-col">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={section === 0}
            aria-label="Previous section"
            className="grid h-4 place-items-center text-[var(--env-text-soft)] transition-colors duration-200 hover:text-[var(--env-text)] disabled:opacity-30"
          >
            <ChevronUp className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={section >= total - 1}
            aria-label="Next section"
            className="grid h-4 place-items-center text-[var(--env-text-soft)] transition-colors duration-200 hover:text-[var(--env-text)] disabled:opacity-30"
          >
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </span>
      </div>
    </div>
  );
}
