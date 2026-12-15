import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FireblazeLockup } from "@/components/brand/FireblazeMark";
import {
  BRAND,
  CENTERS,
  CONTACT,
  FOOTER_COLUMNS,
  verifiedSocials,
} from "@/lib/site";

/**
 * Site footer. Sits on the finale phase, where the design tokens have warmed to
 * deep ink-on-cream and the sunrise planet parks on the horizon, so it needs no
 * special-case styling.
 */
export default function SiteFooter() {
  const socials = verifiedSocials();
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-[var(--env-line)] pb-24 pt-16 sm:pb-28 sm:pt-20">
      {/* The finale parks the sunrise planet on the horizon, so the footer's own
          copy sits over the lit limb. The same veil colour the sections use
          keeps the fine print readable without hiding the planet. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[color-mix(in_oklab,var(--env-veil)_62%,transparent)] via-[color-mix(in_oklab,var(--env-veil)_30%,transparent)] to-transparent"
      />
      <div className="relative mx-auto w-full max-w-[1760px] px-4 sm:px-7">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr] lg:gap-20">
          {/* Brand block */}
          <div>
            <FireblazeLockup size="lg" />
            <p className="mt-6 max-w-[30ch] text-[14px] leading-relaxed text-[var(--env-text-soft)]">
              {BRAND.mission}
            </p>

            <div className="mt-7 space-y-1.5">
              <a
                href={`mailto:${CONTACT.general}`}
                className="block text-[13.5px] text-[var(--env-text)] transition-opacity hover:opacity-70"
              >
                {CONTACT.general}
              </a>
              <a
                href={`tel:${CONTACT.primaryPhone.replace(/\s/g, "")}`}
                className="block text-[13.5px] text-[var(--env-text)] transition-opacity hover:opacity-70"
              >
                {CONTACT.primaryPhone}
              </a>
            </div>

            {socials.length > 0 && (
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="label !text-[10px] !tracking-[0.2em] transition-colors hover:text-fire"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Columns */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {FOOTER_COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="label !text-[10px] !tracking-[0.22em] !text-[var(--env-text)]">
                  {col.title}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href + l.label}>
                      <Link
                        href={l.href}
                        className="group inline-flex items-center gap-1 text-[13px] text-[var(--env-text-soft)] transition-colors duration-300 hover:text-[var(--env-text)]"
                      >
                        {l.label}
                        <ArrowUpRight
                          className="h-3 w-3 shrink-0 opacity-0 transition-opacity duration-300 group-hover:opacity-60"
                          strokeWidth={2}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Centres */}
        <div className="mt-14 grid gap-6 border-t border-[var(--env-line)] pt-8 sm:grid-cols-3">
          {CENTERS.map((c) => (
            <div key={c.name}>
              <p className="text-[13.5px] font-medium text-[var(--env-text)]">
                {c.name}
                <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--env-text-soft)]">
                  {c.role}
                </span>
              </p>
              <p className="mt-2 max-w-[38ch] text-[12.5px] leading-snug text-[var(--env-text-soft)]">
                {c.address}
              </p>
              <p className="mt-2 text-[12px] text-[var(--env-text-soft)]">
                {c.hours}
              </p>
            </div>
          ))}
        </div>

        {/* Oversized wordmark */}
        <div className="mt-16 overflow-hidden">
          <p
            className="select-none font-medium leading-[0.82] tracking-[-0.045em] text-[var(--env-text)] opacity-[0.07]"
            style={{ fontSize: "clamp(3.5rem, 17vw, 15rem)" }}
            aria-hidden
          >
            FIREBLAZE
          </p>
        </div>

        {/* Legal bar */}
        <div className="mt-6 flex flex-col gap-3 border-t border-[var(--env-line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--env-text-soft)]">
            Ignite · Inspire · Innovate
          </p>
          <p className="text-[12px] text-[var(--env-text-soft)]">
            © {year} {BRAND.name}. Founded {BRAND.founded} by {BRAND.founder}.
          </p>
          <div className="flex flex-wrap gap-5">
            <Link
              href="/legal/privacy"
              className="text-[12px] text-[var(--env-text-soft)] transition-colors hover:text-[var(--env-text)]"
            >
              Privacy
            </Link>
            <Link
              href="/legal/terms"
              className="text-[12px] text-[var(--env-text-soft)] transition-colors hover:text-[var(--env-text)]"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
