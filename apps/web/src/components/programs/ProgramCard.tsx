import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import type { Program } from "@/lib/programs";
import { cn } from "@/lib/utils";

/**
 * Program summary card. Used on the homepage rail and on the programs index,
 * so the two views can never drift apart. The whole card is a single link.
 */
export function ProgramCard({
  program,
  featured = false,
  className,
}: {
  program: Program;
  featured?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={`/programs/${program.slug}`}
      className={cn("group block h-full", className)}
    >
      <GlassCard
        tilt
        className={cn(
          "relative flex h-full flex-col p-7",
          featured && "edge-live",
        )}
      >
        {featured && (
          <span className="absolute inset-x-7 top-0 h-px bg-gradient-to-r from-fire via-molten to-transparent" />
        )}

        <div className="flex items-start justify-between gap-4">
          <span className="label">{program.category}</span>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--env-line)] text-[var(--env-text-soft)] transition-colors duration-300 group-hover:border-molten group-hover:bg-molten group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </span>
        </div>

        <h3
          className={cn(
            "editorial mt-6 text-[var(--env-text)]",
            featured ? "text-[24px]" : "text-[20px]",
          )}
        >
          {program.name}
        </h3>

        <p className="label mt-3 !tracking-[0.16em]">{program.badge}</p>

        <p className="pretty mt-4 flex-1 text-[13.5px] leading-relaxed text-[var(--env-text-soft)]">
          {program.summary}
        </p>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {program.stack.slice(0, 4).map((t) => (
            <span
              key={t}
              className="rounded-full border border-[var(--env-line)] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--env-text-soft)]"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="mt-6 flex items-end justify-between gap-4 border-t border-[var(--env-line)] pt-4">
          <div>
            <p className="label">Duration</p>
            <p className="mt-1 text-[13.5px] text-[var(--env-text)]">
              {program.duration}
            </p>
          </div>
          <div className="text-right">
            <p className="label">Fee</p>
            <p className="mt-1 text-[13.5px] font-medium text-[var(--env-text)]">
              {program.fee}
            </p>
          </div>
        </div>
      </GlassCard>
    </Link>
  );
}
