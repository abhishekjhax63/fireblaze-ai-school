import { ArrowRight } from "lucide-react";
import { ProgramDeck } from "@/components/programs/ProgramDeck";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PROGRAMS } from "@/lib/programs";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 04 — Programs.
 *
 * All eight official career programs, presented as an interactive glass deck:
 * one card in the foreground with its neighbours falling back in perspective,
 * driven by drag, arrows, keyboard and category filters. Fees and durations are
 * the published figures (inclusive of 18% GST); nothing is estimated.
 */
export function ProgramsSection() {
  return (
    <SectionShell id="programs" index={4} phase={1} containerClassName="max-w-[1520px]">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHead
          index={4}
          eyebrow="Career programs"
          title={
            <>
              Eight programs. <span className="fire-text">One standard.</span>
            </>
          }
          lede="Every program is built on the tools teams use now, ends in a real build, and carries placement assistance for eligible learners."
        />
        <MagneticButton
          href="/programs"
          variant="outline"
          className="hidden sm:inline-flex"
        >
          View all programs
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </MagneticButton>
      </div>

      <ProgramDeck programs={PROGRAMS} />

      <div className="mt-8 sm:hidden">
        <MagneticButton href="/programs" variant="outline" className="w-full">
          View all programs
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </MagneticButton>
      </div>
    </SectionShell>
  );
}
