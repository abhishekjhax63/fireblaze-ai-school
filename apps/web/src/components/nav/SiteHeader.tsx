"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { FireblazeLockup } from "@/components/brand/FireblazeMark";
import { menuStore } from "@/lib/ui";
import { cn } from "@/lib/utils";

/**
 * The floating header. The brand sits alone on the left inside a dedicated
 * ivory optical-glass plate — it waits over photographs, the planet and the
 * reactive energy field, so it must carry its own surface rather than rely on
 * whatever happens to be behind it. The right carries a small white rectangular
 * "Talk to us" action next to a separate square menu button.
 */
export default function SiteHeader() {
  const menuOpen = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.get,
    menuStore.server,
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:pt-7">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3">
        <Link
          href="/"
          aria-label="Fireblaze AI School — home"
          className="brand-glass sheen pointer-events-auto inline-flex rounded-[16px] px-3 py-2 transition-transform duration-300 [transition-timing-function:var(--ease-cine)] hover:-translate-y-0.5 sm:px-3.5 sm:py-2.5"
        >
          <FireblazeLockup
            tone="dark"
            size="md"
            className="hidden sm:inline-flex"
          />
          <FireblazeLockup
            tone="dark"
            size="sm"
            className="sm:hidden"
          />
        </Link>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <Link
            href="/contact"
            className="group hidden h-11 items-center gap-2 rounded-[10px] bg-white px-5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#111111] shadow-[0_16px_36px_-24px_rgba(80,28,10,0.55)] transition-transform duration-300 [transition-timing-function:var(--ease-cine)] hover:-translate-y-0.5 sm:inline-flex"
          >
            Talk to us
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2}
            />
          </Link>

          <button
            type="button"
            onClick={() => menuStore.toggle()}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="grid h-11 w-11 place-items-center rounded-[10px] bg-white text-[#111111] shadow-[0_16px_36px_-24px_rgba(80,28,10,0.55)] transition-transform duration-300 [transition-timing-function:var(--ease-cine)] hover:-translate-y-0.5"
          >
            <span className="relative block h-3 w-4">
              <span
                className={cn(
                  "absolute left-0 block h-[1.7px] w-4 rounded-full bg-current transition-all duration-400 [transition-timing-function:var(--ease-cine)]",
                  menuOpen ? "top-[5px] rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 block h-[1.7px] rounded-full bg-current transition-all duration-400 [transition-timing-function:var(--ease-cine)]",
                  menuOpen ? "top-[5px] w-4 -rotate-45" : "top-[5px] w-3",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 block h-[1.7px] w-4 rounded-full bg-current transition-all duration-400 [transition-timing-function:var(--ease-cine)]",
                  menuOpen ? "top-[5px] w-0 opacity-0" : "top-[10px]",
                )}
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
