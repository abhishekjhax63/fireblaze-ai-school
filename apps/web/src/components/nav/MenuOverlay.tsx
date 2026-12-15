"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { FireblazeMark } from "@/components/brand/FireblazeMark";
import { BRAND, CENTERS, CONTACT, NAV, verifiedSocials } from "@/lib/site";
import { lockScroll, menuStore } from "@/lib/ui";

const EASE = [0.16, 1, 0.3, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Full-screen navigation. Sits one layer under the header (z-45 vs z-50) so the
 * same button that opened it can close it, and the brand mark stays visible on
 * the obsidian surface.
 */
export default function MenuOverlay() {
  const open = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.get,
    menuStore.server,
  );
  const pathname = usePathname();

  // Route changes close the menu.
  useEffect(() => {
    menuStore.set(false);
  }, [pathname]);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") menuStore.set(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  const socials = verifiedSocials();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="fb-menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="film-grain fixed inset-0 z-[45] overflow-y-auto bg-obsidian text-porcelain"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          {/* watermark */}
          <FireblazeMark className="pointer-events-none absolute -right-16 -top-10 h-[52vmin] w-[52vmin] text-[rgba(255,133,43,0.05)]" />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(70% 50% at 12% 0%, rgba(255,89,31,0.20), transparent 62%)",
            }}
            aria-hidden
          />

          <div className="relative mx-auto w-full max-w-[1760px] px-4 pb-14 pt-28 sm:px-7 sm:pt-32">
            <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
              {/* -------------------------------------------------- navigation */}
              <nav aria-label="Primary">
                {NAV.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.1 + i * 0.045,
                      duration: 0.7,
                      ease: EASE,
                    }}
                  >
                    <Link
                      href={link.href}
                      className="group flex items-baseline gap-4 border-b border-[rgba(255,245,238,0.1)] py-3 sm:py-3.5"
                    >
                      <span className="w-6 shrink-0 font-mono text-[10px] tracking-[0.2em] text-[rgba(255,245,238,0.38)]">
                        {pad(i + 1)}
                      </span>
                      <span className="display block text-[clamp(1.7rem,5.4vw,2.9rem)] text-porcelain transition-all duration-500 [transition-timing-function:var(--ease-cine)] group-hover:translate-x-1.5 group-hover:text-fire">
                        {link.label}
                      </span>
                      <ArrowUpRight
                        className="ml-auto h-5 w-5 shrink-0 translate-y-1 text-[rgba(255,245,238,0.3)] transition-all duration-500 [transition-timing-function:var(--ease-cine)] group-hover:translate-x-1 group-hover:text-fire"
                        strokeWidth={1.5}
                      />
                    </Link>
                  </motion.div>
                ))}
              </nav>

              {/* ----------------------------------------------------- contact */}
              <motion.aside
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.34, duration: 0.7, ease: EASE }}
                className="space-y-9"
              >
                <div>
                  <p className="label !text-[rgba(255,245,238,0.45)]">
                    Talk to a counsellor
                  </p>
                  <a
                    href={`tel:${CONTACT.primaryPhone.replace(/\s/g, "")}`}
                    className="mt-3 block text-[clamp(1.3rem,3.4vw,1.75rem)] font-medium tracking-[-0.02em] text-porcelain transition-colors duration-300 hover:text-fire"
                  >
                    {CONTACT.primaryPhone}
                  </a>
                  <a
                    href={`mailto:${CONTACT.general}`}
                    className="mt-1.5 block text-[13.5px] text-[rgba(255,245,238,0.66)] transition-colors duration-300 hover:text-porcelain"
                  >
                    {CONTACT.general}
                  </a>
                </div>

                <div>
                  <p className="label !text-[rgba(255,245,238,0.45)]">Centres</p>
                  <ul className="mt-3 space-y-3.5">
                    {CENTERS.map((c) => (
                      <li key={c.name} className="flex gap-3">
                        <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-fire" />
                        <span>
                          <span className="block text-[14px] font-medium text-porcelain">
                            {c.name}
                            {c.role === "Head Office" && (
                              <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[rgba(255,245,238,0.42)]">
                                Head Office
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block max-w-[34ch] text-[12.5px] leading-snug text-[rgba(255,245,238,0.55)]">
                            {c.address}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/programs"
                    className="inline-flex items-center gap-2 rounded-full bg-molten px-5 py-3 text-[12.5px] font-medium text-white transition-colors duration-300 hover:bg-fire"
                  >
                    Explore programs
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </Link>
                  <a
                    href={BRAND.playStore}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,245,238,0.22)] px-5 py-3 text-[12.5px] font-medium text-porcelain transition-colors duration-300 hover:border-[rgba(255,245,238,0.55)]"
                  >
                    Get Fireblaze Learn
                  </a>
                </div>

                {socials.length > 0 && (
                  <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[rgba(255,245,238,0.1)] pt-6">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="label !text-[10px] !tracking-[0.2em] text-[rgba(255,245,238,0.55)] transition-colors duration-300 hover:text-fire"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                )}
              </motion.aside>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="mt-16 flex flex-wrap items-end justify-between gap-4 border-t border-[rgba(255,245,238,0.1)] pt-6"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[rgba(255,213,188,0.7)]">
                {BRAND.tagline}
              </p>
              <p className="text-[12px] text-[rgba(255,245,238,0.5)]">
                Founded {BRAND.founded} by {BRAND.founder} · {BRAND.city},{" "}
                {BRAND.state}
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
