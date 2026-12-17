import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The small upper label used above headlines, e.g.
 *   ● FIREBLAZE AI SCHOOL   |   NASSCOM PARTNER
 */
export function SectionLabel({
  children,
  trail,
  className,
  dot = true,
}: {
  children: ReactNode;
  trail?: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_70%,transparent)] px-3.5 py-1.5 backdrop-blur-md",
        className,
      )}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="absolute inset-0 rounded-full bg-molten" />
          <span
            className="absolute inset-0 rounded-full bg-molten"
            style={{ animation: "fb-pulse-ring 2.4s var(--ease-cine) infinite" }}
          />
        </span>
      )}
      <span className="label whitespace-nowrap !text-[10px] !tracking-[0.2em] text-[var(--env-text)]">
        {children}
      </span>
      {trail && (
        // The trailing brand line is the first thing to go when the pill runs
        // out of room. On a phone the two halves wrap into a tall, broken badge
        // — the tagline is not worth that, so the pill stays one clean line.
        <span className="hidden items-center gap-2.5 sm:inline-flex">
          <span className="h-3 w-px bg-[var(--env-line)]" />
          <span className="label whitespace-nowrap !text-[10px] !tracking-[0.18em]">
            {trail}
          </span>
        </span>
      )}
    </span>
  );
}

/** Monospaced section index marker, e.g. "01 / 14".
 *
 * The small orange bar beside it is drawn from the logo's own block geometry:
 * it grows vertically as the section reveals, so every section announces itself
 * with the same brand mark rather than with an unrelated ornament. */
export function SectionIndex({
  index,
  total = 14,
  className,
}: {
  index: number | string;
  total?: number;
  className?: string;
}) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className={cn("label tnum inline-flex items-center gap-2", className)}>
      <span
        aria-hidden
        className="idx-block block h-3.5 w-[3px] shrink-0 rounded-[1px] bg-[var(--env-accent)]"
      />
      <span>
        {typeof index === "number" ? pad(index) : index}
        <span className="mx-1 opacity-40">/</span>
        {pad(total)}
      </span>
    </span>
  );
}
