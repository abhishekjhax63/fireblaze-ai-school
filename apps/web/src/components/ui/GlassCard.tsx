import type { ReactNode, ElementType } from "react";
import { cn } from "@/lib/utils";

/**
 * Restrained glassmorphism surface. One component so the blur, border and
 * inner highlight stay identical everywhere.
 */
export function GlassCard({
  children,
  className,
  as: Tag = "div",
  depth = false,
  soft = false,
  tilt = false,
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Adds lift + shadow on hover — for interactive cards only. */
  depth?: boolean;
  soft?: boolean;
  /**
   * Cursor-responsive 3D tilt. The transform lives in the `.tilt` rule and is
   * fed by the pointer variables Environment.tsx writes, so it stays GPU-only
   * and needs no listener here. Implies the depth lift.
   */
  tilt?: boolean;
}) {
  return (
    <Tag
      className={cn(
        soft ? "glass-soft" : "glass",
        "rounded-[var(--radius-lg)]",
        tilt
          ? "tilt"
          : depth &&
              "transition-[transform,box-shadow] duration-500 [transition-timing-function:var(--ease-cine)] hover:-translate-y-1.5",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
