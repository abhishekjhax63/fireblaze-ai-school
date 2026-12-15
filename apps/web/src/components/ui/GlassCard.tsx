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
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Adds lift + shadow on hover — for interactive cards only. */
  depth?: boolean;
  soft?: boolean;
}) {
  return (
    <Tag
      className={cn(
        soft ? "glass-soft" : "glass",
        "rounded-[var(--radius-lg)]",
        depth &&
          "transition-[transform,box-shadow] duration-500 [transition-timing-function:var(--ease-cine)] hover:-translate-y-1.5",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
