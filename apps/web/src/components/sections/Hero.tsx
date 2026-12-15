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
 * The reference composition: everything centred horizontally, the headline the
 * loudest thing on the page, a black rectangular primary action paired with a
 * quiet underlined secondary one, and a single horizontal glass statistics
 * panel floating below. The Earth rises from the bottom centre *behind* that
 * panel — the camera station parks it low, so only its lit upper limb enters
 * the frame and the headline is never crossed.
 *
 * There is no veil here: the planet is the composition, so the copy sits
 * directly on the warm sky the way the reference does.
 */
export function Hero() {
  return (
    <SectionShell
      id="home"
      index={1}
      phase={0}
      veil={false}
      className="flex min-h-[100svh] flex-col items-center justify-center overflow-hidden pt-28 pb-24 sm:pt-32 sm:pb-28"
      containerClassName="max-w-[1100px]"
    >
      <div className="flex flex-col items-center text-center">
        <div data-enter style={delay(0)}>
          <SectionLabel trail="IGNITE · INSPIRE · INNOVATE">
            FIREBLAZE AI SCHOOL
          </SectionLabel>
        </div>

        <h1
          className="display mt-7 text-balance text-[clamp(2.5rem,7.2vw,4.7rem)] text-[var(--env-text)]"
          data-enter
          style={delay(120)}
        >
          Build the skills.
          <br />
          <span className="fire-text">Shape the future.</span>
        </h1>

        <p
          className="pretty mt-6 max-w-[42ch] text-[clamp(1rem,1.35vw,1.12rem)] leading-relaxed text-[var(--env-text-soft)]"
          data-enter
          style={delay(240)}
        >
          Eight career programs in data science, analytics, full stack
          development and Generative AI — taught in Nagpur classrooms and live
          online since 2017, with real projects and honest placement assistance.
        </p>

        <div
          className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4"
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

      {/* Horizontal glass statistics panel — the planet rises behind it. */}
      <div
        className="mt-14 w-full max-w-[900px] sm:mt-16"
        data-enter
        style={delay(540)}
      >
        <div className="glass rounded-[20px] px-5 py-6 sm:px-9 sm:py-7">
          <div className="grid grid-cols-1 divide-y divide-[var(--env-line)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {HERO_PANEL.map((s, i) => (
              <div
                key={s.label}
                className={cn(
                  "px-1 py-4 text-center sm:py-0",
                  i > 0 && "sm:pl-7",
                  i < HERO_PANEL.length - 1 && "sm:pr-7",
                )}
              >
                <p className="text-[clamp(1.35rem,2.4vw,1.7rem)] font-medium tracking-[-0.02em] text-[var(--env-text)]">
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
      <div className="pointer-events-none mt-10 hidden flex-col items-center gap-3 sm:flex">
        <span className="label !text-[9px] !tracking-[0.42em]">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-[var(--env-line)]">
          <span className="fb-scroll-pip absolute left-1/2 h-4 w-[2px] -translate-x-1/2 rounded-full bg-[var(--env-accent)]" />
        </span>
      </div>

      <p className="label mt-6 !text-[9.5px] sm:hidden">
        {BRAND.tagline.toUpperCase()} · {BRAND.city}
      </p>
    </SectionShell>
  );
}
