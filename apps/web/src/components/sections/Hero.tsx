import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { BRAND } from "@/lib/brand";
import { HERO_PANEL } from "@/lib/content";
import { cn } from "@/lib/utils";
import { SectionShell } from "./SectionShell";

const delay = (ms: number) =>
  ({ "--enter-delay": `${ms}ms` }) as CSSProperties;

/**
 * 01 — Hero.
 *
 * Anchored to the first camera station: the globe sits low and large behind a
 * single centred column, with the glass stat plate floating over its horizon
 * exactly as the reference does. Every element is held back by [data-enter]
 * until the loading sequence releases the document.
 */
export function Hero() {
  return (
    <SectionShell
      id="home"
      index={1}
      phase={0}
      className="flex min-h-[100svh] items-center overflow-hidden pt-32 pb-36 sm:pt-36"
      containerClassName="max-w-[1280px]"
    >
      <div className="flex flex-col items-center text-center">
        <div data-enter style={delay(0)}>
          <SectionLabel trail={`Est. ${BRAND.foundedYear} · ${BRAND.city}`}>
            {BRAND.tagline.toUpperCase()}
          </SectionLabel>
        </div>

        <h1
          className="display mt-8 max-w-[17ch] text-[clamp(2.5rem,7.2vw,5.5rem)] text-[var(--env-text)]"
          data-enter
          style={delay(120)}
        >
          Master the skills
          <br />
          <span className="fire-text">the AI era runs on.</span>
        </h1>

        <p
          className="pretty mt-7 max-w-[60ch] text-[15.5px] leading-relaxed text-[var(--env-text-soft)] sm:text-[16px]"
          data-enter
          style={delay(240)}
        >
          Eight career programs in data science, analytics, full stack development and
          Generative AI — taught in Nagpur classrooms and live online since 2017. Real
          projects, industry mentors, and genuine placement assistance. Never a
          placement promise.
        </p>

        <div
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
          data-enter
          style={delay(360)}
        >
          <MagneticButton href="/programs" variant="fire" size="lg">
            Explore programs
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
          <MagneticButton href="/contact" variant="outline" size="lg">
            Book a free demo class
          </MagneticButton>
        </div>

        <p className="label mt-6" data-enter style={delay(480)}>
          Free counselling · 3 Nagpur centres · Live online across Maharashtra
        </p>

        {/* Glass stat plate floating over the globe's horizon. */}
        <div className="mt-16 w-full sm:mt-20" data-enter style={delay(600)}>
          <div className="glass mx-auto max-w-[920px] rounded-[var(--radius-lg)] px-6 py-6 sm:px-9 sm:py-7">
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
      </div>

      {/* Scroll cue, pinned to the bottom of the first frame. */}
      <div className="pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 sm:flex">
        <span className="label !text-[9px] !tracking-[0.42em]">Scroll</span>
        <span className="h-12 w-px bg-gradient-to-b from-[var(--env-text)] to-transparent opacity-50" />
      </div>
    </SectionShell>
  );
}
