import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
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
 * Daylight station: a large photoreal Earth sits low in the lower-right of the
 * frame (aimed there by camera station 01's pan, not by dimming), while the
 * copy occupies the open left side so type never crosses the planet. The glass
 * stat strip floats over the horizon on a liquid-glass plate, and the scroll
 * cue reads like a small spacecraft instrument.
 *
 * Every element is held back by [data-enter] until the loader releases the
 * document, so the headline arrives as the portal opens.
 */
export function Hero() {
  return (
    <SectionShell
      id="home"
      index={1}
      phase={0}
      veil={false}
      className="flex min-h-[100svh] items-center overflow-hidden pt-32 pb-28 sm:pt-36 sm:pb-32"
      containerClassName="max-w-[1760px]"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* Copy — left column. The right column stays open for the Earth. */}
        <div className="flex flex-col items-start">
          <div data-enter style={delay(0)}>
            <SectionLabel trail={`Est. ${BRAND.foundedYear} · ${BRAND.city}`}>
              {BRAND.tagline.toUpperCase()}
            </SectionLabel>
          </div>

          <h1
            className="display mt-7 max-w-[14ch] text-[clamp(2.5rem,6.6vw,5.4rem)] text-[var(--env-text)]"
            data-enter
            style={delay(120)}
          >
            Build the skills.
            <br />
            <span className="fire-text">Shape the future.</span>
          </h1>

          <p
            className="pretty mt-7 max-w-[54ch] text-[15.5px] leading-relaxed text-[var(--env-text-soft)] sm:text-[16px]"
            data-enter
            style={delay(240)}
          >
            Eight career programs in data science, analytics, full stack
            development and Generative AI — taught in Nagpur classrooms and live
            online since 2017. Real projects, industry mentors, and genuine
            placement assistance. Never a placement promise.
          </p>

          <div
            className="mt-9 flex flex-wrap items-center gap-3"
            data-enter
            style={delay(360)}
          >
            <MagneticButton href="/programs" variant="glass" size="lg">
              Explore Programs
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </MagneticButton>
            <MagneticButton
              href="/fireblaze-learn"
              variant="glassSoft"
              size="lg"
            >
              Discover Fireblaze Learn
            </MagneticButton>
          </div>

          <p className="label mt-6" data-enter style={delay(480)}>
            Free counselling · 3 Nagpur centres · Live online across Maharashtra
          </p>
        </div>

        {/* Open stage for the Earth — intentionally empty. */}
        <div className="hidden lg:block" aria-hidden />
      </div>

      {/* Floating glass stat strip, over the planet's horizon. */}
      <div className="mt-16 sm:mt-20" data-enter style={delay(600)}>
        <div className="glass-deep max-w-[980px] rounded-[var(--radius-lg)] px-6 py-6 sm:px-9 sm:py-7">
          <div className="grid grid-cols-1 divide-y divide-[var(--env-line)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {HERO_PANEL.map((s, i) => (
              <div
                key={s.label}
                className={cn(
                  "px-1 py-4 text-center sm:py-1 sm:text-left",
                  i > 0 && "sm:pl-8",
                )}
              >
                <p className="text-[20px] font-medium tracking-[-0.02em] text-[var(--env-text)] sm:text-[22px]">
                  {s.value}
                </p>
                <p className="label mt-1.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Spacecraft-style scroll cue. */}
      <div className="pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 sm:flex">
        <span className="label !text-[9px] !tracking-[0.42em]">Scroll</span>
        <span className="relative h-14 w-px overflow-hidden bg-[var(--env-line)]">
          <span className="fb-scroll-pip absolute left-1/2 h-4 w-[2px] -translate-x-1/2 rounded-full bg-[var(--env-accent)]" />
        </span>
      </div>
    </SectionShell>
  );
}
