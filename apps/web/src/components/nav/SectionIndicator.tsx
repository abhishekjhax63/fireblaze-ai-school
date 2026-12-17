"use client";

import { useSyncExternalStore } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { sceneStore } from "@/lib/scene-store";
import { scrollToTarget } from "@/lib/lenis";
import { menuStore } from "@/lib/ui";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The section navigator: a small light plate in the bottom-left reading
 * "01 / 15" with stacked previous/next controls that glide to the neighbouring
 * section. A hairline progress rail runs along the base of the plate and the
 * active number rolls over as the reader moves through the page.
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

  const progress = total > 0 ? ((section + 1) / total) * 100 : 0;

  return (
    <div
      className={cn(
        // Below the desktop breakpoint the navigator competes with the photo
        // frames for the bottom-left corner, so it stands down and leaves the
        // space to the content — the small-screen layout keeps only the
        // essential controls.
        "fb-float fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-50 max-lg:hidden sm:bottom-6 sm:left-7",
        menuOpen
          ? "pointer-events-none translate-y-3 opacity-0"
          : "opacity-100",
      )}
    >
      <div className="relative overflow-hidden rounded-[16px] border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_78%,transparent)] py-2 pl-3.5 pr-2 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <span className="tnum flex items-baseline font-mono text-[11px] tracking-[0.16em] text-[var(--env-text)]">
            {/* The key remounts the number so the roll replays on every change. */}
            <span key={section} className="num-roll inline-block">
              {pad(section + 1)}
            </span>
            <span className="mx-1 text-[var(--env-text-soft)]">/</span>
            <span className="text-[var(--env-text-soft)]">{pad(total)}</span>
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

        {/* Thin animated progress rail — the active section's share of the whole. */}
        <span className="absolute inset-x-3 bottom-0 h-px overflow-hidden rounded-full bg-[var(--env-line)]">
          <span
            className="block h-full origin-left bg-[var(--env-accent)] transition-[width] duration-700 [transition-timing-function:var(--ease-cine)]"
            style={{ width: `${progress}%` }}
          />
        </span>
      </div>
    </div>
  );
}
