"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { FireblazeLockup } from "@/components/brand/FireblazeMark";
import { sceneStore } from "@/lib/scene-store";
import { NAV } from "@/lib/site";
import { menuStore } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** The links that fit the floating bar; the rest live in the full-screen menu. */
const BAR_LINKS = NAV.filter((l) =>
  ["/", "/programs", "/fireblaze-learn", "/placements", "/about"].includes(
    l.href,
  ),
);

/**
 * Floating liquid-glass navigation.
 *
 * A single glass capsule that floats over the journey: its body, border and
 * highlights are the shared liquid-glass tokens, so it re-tones with the sky
 * from daylight through to the obsidian finale without any theme switch. The
 * active route is marked by a liquid indicator that glides between links, and
 * it lifts on a stronger shadow once the page has left the hero.
 */
export default function SiteHeader() {
  const menuOpen = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.get,
    menuStore.server,
  );
  const { section } = useSyncExternalStore(
    sceneStore.subscribe,
    sceneStore.get,
    sceneStore.server,
  );
  const pathname = usePathname();
  const lifted = section > 0 || pathname !== "/";

  const listRef = useRef<HTMLDivElement | null>(null);
  const [indicator, setIndicator] = useState<{ x: number; w: number } | null>(
    null,
  );

  useEffect(() => {
    const measure = () => {
      const list = listRef.current;
      if (!list) return;
      const el = list.querySelector<HTMLElement>('[data-active="true"]');
      if (!el) {
        setIndicator(null);
        return;
      }
      setIndicator({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pathname]);

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-5"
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
      <div className="mx-auto w-full max-w-[1240px]">
        <div
          className={cn(
            "glass-deep pointer-events-auto flex items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 transition-shadow duration-500 [transition-timing-function:var(--ease-cine)] sm:pl-5",
            lifted ? "shadow-[0_30px_70px_-34px_rgba(9,15,30,0.55)]" : "",
          )}
        >
          {/* Brand */}
          <Link
            href="/"
            className="rounded-full transition-opacity duration-300 hover:opacity-80"
            aria-label="Fireblaze AI School — home"
          >
            <FireblazeLockup size="md" className="hidden sm:inline-flex" />
            <FireblazeLockup size="sm" className="sm:hidden" />
          </Link>

          {/* Primary links — desktop only */}
          <div
            ref={listRef}
            className="relative hidden items-center gap-0.5 lg:flex"
          >
            {indicator && (
              <span
                aria-hidden
                className="absolute inset-y-0.5 left-0 -z-0 rounded-full bg-[color-mix(in_oklab,var(--env-glass-hi)_85%,transparent)] shadow-[inset_0_1px_0_0_var(--env-glass-hi)] transition-all duration-500 [transition-timing-function:var(--ease-cine)]"
                style={{ transform: `translateX(${indicator.x}px)`, width: indicator.w }}
              />
            )}
            {BAR_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-active={active}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative z-10 rounded-full px-3.5 py-2 text-[12.5px] tracking-[-0.01em] transition-colors duration-300",
                    active
                      ? "text-[var(--env-text)]"
                      : "text-[var(--env-text-soft)] hover:text-[var(--env-text)]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/contact"
              className="group hidden items-center gap-2 rounded-full bg-[var(--env-accent)] px-4 py-2.5 text-[12.5px] font-medium text-white transition-colors duration-300 hover:brightness-110 sm:inline-flex"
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
              className="grid h-10 w-10 place-items-center rounded-full bg-[color-mix(in_oklab,var(--env-glass-hi)_75%,transparent)] text-[var(--env-text)] transition-colors duration-300 hover:bg-[var(--env-glass-hi)]"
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
                    "absolute left-0 block h-[1.6px] w-4 rounded-full bg-current transition-all duration-400 [transition-timing-function:var(--ease-cine)]",
                    menuOpen ? "top-[5px] w-0 opacity-0" : "top-[10px]",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
