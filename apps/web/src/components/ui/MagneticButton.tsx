"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "primary"
  | "outline"
  | "ghost"
  | "fire"
  | "glass"
  | "glassSoft"
  | "orbital"
  | "editorial";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "sheen bg-obsidian text-porcelain border border-obsidian hover:bg-[#1c1614] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_18px_40px_-22px_rgba(16,12,11,0.7)]",
  // Ignition — the primary fire CTA. A glossy orange gradient with a
  // reflective top edge, a diagonal light sweep (.sheen) and a pointer-following
  // surface highlight (.btn-surface), over a layered ambient shadow.
  fire: [
    "sheen btn-surface text-white border border-[rgba(255,255,255,0.30)]",
    "bg-[linear-gradient(180deg,#ff8347_0%,#ff5a22_48%,#e0430f_100%)]",
    "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.55),inset_0_-2px_5px_-1px_rgba(122,26,0,0.5),0_14px_30px_-14px_rgba(217,46,25,0.75)]",
    "hover:brightness-[1.05]",
    "hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.62),inset_0_-2px_5px_-1px_rgba(122,26,0,0.5),0_20px_44px_-14px_rgba(217,46,25,0.9)]",
  ].join(" "),
  outline:
    "border border-[var(--env-line)] text-[var(--env-text)] hover:border-[var(--env-text)] bg-transparent",
  ghost:
    "border border-transparent text-[var(--env-text)] hover:bg-[color-mix(in_oklab,var(--env-text)_8%,transparent)]",
  // Premium liquid-glass buttons — the optical stack lives in .glass-deep/.glass-soft.
  glass: "glass-deep text-[var(--env-text)] hover:text-[var(--env-accent)]",
  glassSoft: "glass-soft text-[var(--env-text)] hover:text-[var(--env-accent)]",
  // Orbital — a premium dark surface with a warm border and an orange
  // circular arrow badge (the trailing icon is promoted into the badge).
  orbital: "btn-orbital btn-surface font-medium",
  // Editorial — a quiet underlined text action for supporting links.
  editorial: "btn-editorial h-auto gap-1.5 font-medium tracking-[-0.01em]",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-4 text-[12px] gap-1.5",
  md: "h-11 px-5 text-[13px] gap-2",
  lg: "h-[52px] px-7 text-[14px] gap-2.5",
};

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: Variant;
  size?: Size;
  className?: string;
  external?: boolean;
  magnetic?: boolean;
  ariaLabel?: string;
  type?: "button" | "submit";
  disabled?: boolean;
};

/**
 * Small, elegant button with a subtle magnetic pull on desktop pointer devices.
 * The transform is applied to the element itself so the hit area stays exact.
 */
export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  size = "md",
  className,
  external,
  magnetic = true,
  ariaLabel,
  type = "button",
  disabled,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    // Touch devices have no hover surface, so the pointer highlight is skipped
    // entirely rather than being written and never shown.
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const r = el.getBoundingClientRect();
    // Pointer-following surface highlight, consumed by .btn-surface and
    // .btn-orbital so the sheen tracks the cursor instead of sitting still.
    el.style.setProperty(
      "--mx",
      `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`,
    );
    el.style.setProperty(
      "--my",
      `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`,
    );

    if (!magnetic) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Normalised pointer offset, -1..1, so the lean is consistent whether the
    // control is a 36px chip or a 52px CTA.
    const fx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const fy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const mx = e.clientX - (r.left + r.width / 2);
    const my = e.clientY - (r.top + r.height / 2);
    // A constant -1.5px so the surface lifts as the pointer arrives, then the
    // magnetic pull rides on top of it. A small a-perspective lean (max 3°/5°)
    // gives the control real depth without turning it into a gimmick.
    el.style.transform = `perspective(680px) rotateX(${(-fy * 3).toFixed(2)}deg) rotateY(${(fx * 5).toFixed(2)}deg) translate3d(${(mx * 0.12).toFixed(2)}px, ${(my * 0.18 - 1.5).toFixed(2)}px, 0)`;
  };

  const onLeave = () => {
    const el = ref.current;
    if (el) el.style.transform = "translate3d(0,0,0)";
  };

  // Orbital and Editorial carry their own bespoke trailing-icon motion, so the
  // shared "step forward on hover" arrow rule is skipped for them.
  const withArrowStep = variant !== "orbital" && variant !== "editorial";

  // Variants that carry the travelling Directional Ignition block. Quiet text
  // actions stay unlit so the effect is reserved for real surfaces.
  const hasIgnition = variant !== "editorial" && variant !== "ghost";

  // The 3D face lands on the solid-bodied controls, where a convex gloss and a
  // machined bevel read as a real material. The minimal outline/ghost actions
  // and the already-optical glass stack keep their existing restraint.
  const hasGloss =
    variant === "fire" || variant === "primary" || variant === "orbital";

  // Signature ignition layer — the thin orange light that travels the perimeter
  // on hover. The orange CTA is the one surface warm enough to carry it; every
  // other variant keeps its own restraint.
  //
  // Directional Ignition — the compact rectangular block of brand light that
  // crosses the surface once per hover, and the short internal pulse that
  // answers a press. Drawn from the logo's own block geometry, so the button's
  // motion belongs to Fireblaze rather than to a generic gradient sweep.
  const inner = (
    <>
      {hasGloss && <span aria-hidden className="btn-gloss" />}
      {variant === "fire" && <span aria-hidden className="btn-ignite" />}
      {hasIgnition && <span aria-hidden className="btn-block" />}
      {children}
    </>
  );

  const classes = cn(
    // `isolate` gives the button its own stacking context, which is what keeps
    // the gloss layer's z-index:-1 tucked inside the control.
    "group relative isolate inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-medium tracking-[-0.01em]",
    hasIgnition && "btn-dir",
    // Transform, shadow and the magnetic offset ride a spring so a hover and a
    // press both land with a little physical life; colour and border stay on
    // the calmer cinematic curve so the surface never flickers.
    "[transition:transform_420ms_var(--ease-spring),box-shadow_420ms_var(--ease-spring),background-color_300ms_var(--ease-cine),border-color_300ms_var(--ease-cine),color_300ms_var(--ease-cine)]",
    "active:scale-[0.96]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--env-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
    withArrowStep &&
      "[&>svg:last-child]:[transition:transform_300ms_var(--ease-spring)] group-hover:[&>svg:last-child]:translate-x-1",
    "will-change-transform",
    SIZES[size],
    VARIANTS[variant],
    disabled && "pointer-events-none opacity-50",
    className,
  );

  if (href) {
    const isExternal = external ?? /^https?:|^mailto:|^tel:/.test(href);
    if (isExternal) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          aria-label={ariaLabel}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        className={classes}
        aria-label={ariaLabel}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      className={classes}
      aria-label={ariaLabel}
      disabled={disabled}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {inner}
    </button>
  );
}
