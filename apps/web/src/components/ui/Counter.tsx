"use client";

import { useInView } from "@/hooks/use-in-view";
import { formatCount, useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/lib/utils";

/** Animated integer counter that starts when scrolled into view. */
export function Counter({
  to,
  suffix = "",
  className,
  duration,
  decimals = 0,
}: {
  to: number;
  suffix?: string;
  className?: string;
  duration?: number;
  decimals?: number;
}) {
  const [ref, inView] = useInView<HTMLSpanElement>({ threshold: 0.4 });
  const value = useCountUp(to, inView, { duration, decimals });

  return (
    <span ref={ref} className={cn("tnum", className)}>
      {decimals ? value.toFixed(decimals) : formatCount(value)}
      {suffix}
    </span>
  );
}

/**
 * Stat value that is either a number (animated) or an already-formatted string
 * (rendered as-is, e.g. "18 LPA", "Since 2017").
 */
export function StatValue({
  value,
  suffix = "",
  className,
}: {
  value: number | string;
  suffix?: string;
  className?: string;
}) {
  if (typeof value === "number") {
    return <Counter to={value} suffix={suffix} className={className} />;
  }
  return <span className={cn("tnum", className)}>{value}</span>;
}
