import { F_SEGMENTS, LOGO_BOX } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * The original Fireblaze mark, drawn from the exact segment geometry in
 * lib/brand.ts so the shape can never drift from the source logo.
 * Uses `currentColor` so it can sit on porcelain, orange or obsidian.
 */
export function FireblazeMark({
  className,
  title = "Fireblaze",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${LOGO_BOX} ${LOGO_BOX}`}
      className={className}
      role="img"
      aria-label={title}
      fill="currentColor"
    >
      {F_SEGMENTS.map((s, i) => (
        <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} />
      ))}
    </svg>
  );
}

/** Mark inside the brand orange tile — used for app icons and avatars. */
export function FireblazeTile({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "brand-tile inline-grid place-items-center bg-fire text-white",
        "rounded-[28%]",
        className,
      )}
    >
      {/* `relative` only — never a z-index — so the mark sits above the gloss
          but still lets the spark sweep pass over it. */}
      <FireblazeMark className="relative h-[62%] w-[62%] text-white" />
    </span>
  );
}

/**
 * Full lockup: the real mark — white segmented F on the brand-orange tile —
 * plus the wordmark. The wordmark is set in live type (not an image) so
 * letter-spacing stays under typographic control at every size, and it is
 * filled with the same fire gradient the rest of the product runs on, which
 * drifts slowly across the letters. The name stays a real, selectable string.
 */
export function FireblazeLockup({
  className,
  markClass,
  size = "md",
  tone = "auto",
}: {
  className?: string;
  markClass?: string;
  size?: "sm" | "md" | "lg";
  /**
   * Only the descriptor line is tone-aware: `auto` inherits the environment ink
   * so it re-tones with the sky, while `dark` pins it to a fixed warm brown for
   * the floating brand plate, whose cream glass never changes. The wordmark
   * itself is always the fire gradient, so it reads the same everywhere.
   */
  tone?: "auto" | "dark";
}) {
  const inkSoft =
    tone === "dark" ? "rgba(126,66,34,0.8)" : "var(--env-text-soft)";
  const scale = {
    sm: { name: "text-[12px]", sub: "text-[8px]", gap: "gap-2", mk: "h-5 w-5" },
    md: { name: "text-[14px]", sub: "text-[8.5px]", gap: "gap-2.5", mk: "h-6 w-6" },
    lg: { name: "text-[19px]", sub: "text-[10px]", gap: "gap-3.5", mk: "h-8 w-8" },
  }[size];

  return (
    <span className={cn("inline-flex items-center", scale.gap, className)}>
      <FireblazeTile className={cn("shrink-0", markClass ?? scale.mk)} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "brand-word font-semibold uppercase tracking-[0.16em]",
            scale.name,
          )}
        >
          Fireblaze
        </span>
        <span
          className={cn(
            "mt-[3px] font-mono uppercase tracking-[0.3em]",
            scale.sub,
          )}
          style={{ color: inkSoft }}
        >
          AI School
        </span>
      </span>
    </span>
  );
}
