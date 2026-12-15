"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { FireblazeLockup } from "@/components/brand/FireblazeMark";
import { menuStore } from "@/lib/ui";
import { cn } from "@/lib/utils";

/**
 * Minimal floating navigation.
 *
 * The reference keeps the brand at top-left and a single action plus menu
 * trigger at top-right, over the moving environment — no opaque app bar. The
 * type colour follows `--env-text`, so it stays legible when the finale inverts
 * the whole system to obsidian.
 */
export default function SiteHeader() {
  const menuOpen = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.get,
    menuStore.server,
  );
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-50"
      // While the obsidian menu owns the screen, keep the brand legible on it.
      style={
        menuOpen
          ? ({
              "--env-text": "#fff5ee",
              "--env-text-soft": "rgba(255,245,238,0.62)",
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className="mx-auto flex w-full max-w-[1760px] items-center justify-between gap-4 px-4 py-4 sm:px-7 sm:py-6">
        {/* Brand */}
        <Link
          href="/"
          className="pointer-events-auto rounded-full transition-opacity duration-300 hover:opacity-80"
          aria-label="Fireblaze AI School — home"
        >
          <FireblazeLockup size="md" className="hidden sm:inline-flex" />
          <FireblazeLockup size="sm" className="sm:hidden" />
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/contact"
            className="pointer-events-auto group hidden items-center gap-2 rounded-full bg-porcelain px-5 py-3 text-[12.5px] font-medium tracking-[-0.01em] text-obsidian shadow-[0_16px_36px_-22px_rgba(16,12,11,0.6)] transition-colors duration-300 hover:bg-white sm:inline-flex"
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
            className="pointer-events-auto grid h-11 w-11 place-items-center rounded-[14px] bg-porcelain text-obsidian shadow-[0_16px_36px_-22px_rgba(16,12,11,0.6)] transition-colors duration-300 hover:bg-white"
          >
            <span className="relative block h-3 w-4">
              <span
                className={cn(
                  "absolute left-0 block h-[1.6px] w-4 rounded-full bg-current transition-all duration-400 [transition-timing-function:var(--ease-cine)]",
                  menuOpen ? "top-[5px] rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 block h-[1.6px] rounded-full bg-current transition-all duration-400 [transition-timing-function:var(--ease-cine)]",
                  menuOpen ? "top-[5px] w-4 -rotate-45" : "top-[5px] w-3",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 block h-[1.6px] rounded-full bg-current transition-all duration-400 [transition-timing-function:var(--ease-cine)]",
                  menuOpen ? "top-[5px] w-0 opacity-0" : "top-[10px] w-4",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* A hairline that only appears once the page has moved on from the hero */}
      {isHome && (
        <div className="pointer-events-none mx-auto max-w-[1760px] px-4 sm:px-7">
          <div className="h-px w-full bg-[var(--env-line)] opacity-0 transition-opacity duration-700" />
        </div>
      )}
    </header>
  );
}
