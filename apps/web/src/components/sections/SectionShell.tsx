import type { ReactNode } from "react";
import { SectionIndex, SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/utils";

/**
 * Standard section frame.
 *
 * Every landing section is registered here so the ScrollEngine can track which
 * one owns the viewport and which environment phase it should drive. The index
 * is explicit rather than derived, so the "01 / 15" markers always agree with
 * the DOM order even if a section is moved.
 */
export function SectionShell({
  id,
  index,
  phase,
  className,
  containerClassName,
  veil = true,
  children,
}: {
  id?: string;
  index: number;
  phase: 0 | 1 | 2 | 3 | 4;
  className?: string;
  containerClassName?: string;
  /** Paint the centre-weighted readability wash behind the content. Off for
   *  the hero and the sunrise finale, where the planet *is* the composition. */
  veil?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-section=""
      data-phase={phase}
      data-index={index}
      className={cn(
        "relative py-20 sm:py-28 lg:py-32",
        veil && "veil",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-[1760px] px-4 sm:px-7",
          containerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** Section heading block: index marker, eyebrow, headline, optional lede. */
export function SectionHead({
  index,
  total = 15,
  eyebrow,
  title,
  lede,
  className,
  maxWidth = "56ch",
}: {
  index: number;
  total?: number;
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  className?: string;
  maxWidth?: string;
}) {
  return (
    <div className={cn("max-w-[var(--head-max)]", className)} style={{ ["--head-max" as string]: maxWidth }}>
      <div className="flex flex-wrap items-center gap-3" data-reveal>
        <SectionIndex index={index} total={total} />
        {eyebrow && (
          <>
            <span className="h-3 w-px bg-[var(--env-line)]" />
            <SectionLabel dot={false}>{eyebrow}</SectionLabel>
          </>
        )}
      </div>

      <h2
        className="display mt-5 text-[clamp(1.9rem,4.9vw,3.35rem)] text-[var(--env-text)]"
        data-reveal="mask"
      >
        <span className="mask-inner">{title}</span>
      </h2>

      {lede && (
        <p
          className="pretty mt-5 max-w-[62ch] text-[15px] leading-relaxed text-[var(--env-text-soft)]"
          data-reveal
        >
          {lede}
        </p>
      )}
    </div>
  );
}

/** Small monospace eyebrow used inside cards and rails. */
export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn("label", className)}>{children}</p>;
}
