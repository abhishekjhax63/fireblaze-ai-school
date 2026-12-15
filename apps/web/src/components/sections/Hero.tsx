import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { BRAND } from "@/lib/brand";
import { HERO_PANEL } from "@/lib/content";
import { cn } from "@/lib/utils";
import { SectionShell } from "./SectionShell";

const delay = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as CSSProperties;

/**
 * 01 — Hero.
 *
 * An asymmetric editorial composition rather than a centred stack: the headline
 * and the lede occupy the left columns and the Earth is aimed into the lower
 * right, so the copy always sits on open sky. The statistics live in a floating
 * glass information dock pinned under the copy — deliberately smaller and
 * quieter than the headline, so the type stays the loudest thing on the page.
 *
 * There is no veil here: the planet is the composition, so the copy sits
 * directly on the warm sky.
 */
export function Hero() {
  return (
    <SectionShell
      id="home"
      index={1}
      phase={0}
      veil={false}
      className="flex min-h-[100svh] flex-col justify-center overflow-hidden pt-32 pb-24 sm:pt-36 sm:pb-28"
      containerClassName="max-w-[1760px]"
    >
      <div className="grid w-full gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-6">
          <div data-enter style={delay(0)}>
            <SectionLabel trail="IGNITE · INSPIRE · INNOVATE">
              FIREBLAZE AI SCHOOL
            </SectionLabel>
          </div>

          <h1
            className="display mt-7 text-[clamp(2.5rem,6.4vw,4.6rem)] text-[var(--env-text)]"
            data-enter
            style={delay(120)}
          >
            Build the skills.
            <br />
            <span className="fire-text">Shape the future.</span>
          </h1>

          <p
            className="pretty mt-6 max-w-[46ch] text-[clamp(1rem,1.35vw,1.12rem)] leading-relaxed text-[var(--env-text-soft)]"
            data-enter
            style={delay(240)}
          >
            Eight career programs in data science, analytics, full stack
            development and Generative AI — taught in Nagpur classrooms and live
            online since 2017, with real projects and honest placement
            assistance.
          </p>

          <div
            className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
            data-enter
            style={delay(360)}
          >
            <MagneticButton
              href="/programs"
              variant="primary"
              size="lg"
              className="!rounded-[10px] px-8"
            >
              EXPLORE PROGRAMS
              <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
            </MagneticButton>

            <Link
              href="/fireblaze-learn"
              className="group inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.16em] text-[var(--env-text)]"
            >
              <span className="border-b border-[color-mix(in_oklab,var(--env-text)_45%,transparent)] pb-1 transition-colors duration-300 group-hover:border-[var(--env-text)]">
                Discover Fireblaze Learn
              </span>
              <ArrowDown
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.9}
              />
            </Link>
          </div>
        </div>
      </div>

      {/* Floating glass information dock — the planet rises behind it from the
          lower right, so it is anchored to the left, under the copy. */}
      <div className="mt-14 w-full max-w-[640px]" data-enter style={delay(540)}>
        <div className="glass-deep rounded-[22px] px-5 py-5 sm:px-7 sm:py-6">
          <div className="grid grid-cols-1 divide-y divide-[var(--env-line)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {HERO_PANEL.map((s, i) => (
              <div
                key={s.label}
                className={cn(
                  "px-0 py-4 sm:py-0",
                  i > 0 && "sm:pl-6",
                  i < HERO_PANEL.length - 1 && "sm:pr-6",
                )}
              >
                <p className="text-[clamp(1.35rem,2.1vw,1.6rem)] font-medium tracking-[-0.02em] text-[var(--env-text)]">
                  {s.value}
                </p>
                <p className="label mt-2 !text-[9.5px] !tracking-[0.24em]">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll cue — a small instrument, not a decoration. */}
      <div className="mt-10 flex items-end gap-4">
        <div className="pointer-events-none flex flex-col items-center gap-3">
          <span className="label !text-[9px] !tracking-[0.42em]">Scroll</span>
          <span className="relative h-12 w-px overflow-hidden bg-[var(--env-line)]">
            <span className="fb-scroll-pip absolute left-1/2 h-4 w-[2px] -translate-x-1/2 rounded-full bg-[var(--env-accent)]" />
          </span>
        </div>
        <span className="label pb-1 !text-[9px]">
          {BRAND.tagline.toUpperCase()} · {BRAND.city}
        </span>
      </div>
    </SectionShell>
  );
}
