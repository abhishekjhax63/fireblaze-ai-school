import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { ProgramCard } from "@/components/programs/ProgramCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PROGRAMS } from "@/lib/programs";
import { cn } from "@/lib/utils";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 04 — Programs.
 *
 * All eight official career programs, at a glance. Fees and durations are the
 * published figures (inclusive of 18% GST); nothing is estimated.
 */
export function ProgramsSection() {
  return (
    <SectionShell id="programs" index={4} phase={1}>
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
        <MagneticButton href="/programs" variant="outline" className="hidden sm:inline-flex">
          View all programs
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </MagneticButton>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {PROGRAMS.map((p, i) => (
          <div
            key={p.slug}
            className={cn("h-full", p.flagship && "md:col-span-2")}
            data-reveal
            style={{ "--reveal-delay": `${(i % 4) * 80}ms` } as CSSProperties}
          >
            <ProgramCard program={p} featured={p.flagship} />
          </div>
        ))}
      </div>

      <div className="mt-10 sm:hidden">
        <MagneticButton href="/programs" variant="outline" className="w-full">
          View all programs
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </MagneticButton>
      </div>
    </SectionShell>
  );
}
