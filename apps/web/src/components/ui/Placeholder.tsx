import { cn, hash01 } from "@/lib/utils";
import type { AssetSlot } from "@/lib/assets";

/**
 * An honest placeholder for a photograph that has not been supplied yet.
 *
 * It never pretends to be a real photo: it renders a restrained brand-toned
 * surface and states the exact filename and subject required, so the missing
 * asset list is visible in context as well as in the README.
 */
export function Placeholder({
  slot,
  className,
  compact = false,
}: {
  slot: AssetSlot;
  className?: string;
  compact?: boolean;
}) {
  const seed = hash01(slot.key);
  const angle = Math.round(seed * 40 - 20);

  return (
    <div
      className={cn(
        "relative overflow-hidden isolate",
        "bg-[linear-gradient(140deg,#ffd5bc_0%,#ff852b_46%,#d92e19_100%)]",
        "flex flex-col justify-between",
        className,
      )}
      style={{ aspectRatio: slot.ratio }}
      aria-label={`Placeholder for ${slot.label}`}
      role="img"
    >
      {/* fine diagonal hatching, keeps the block from reading as a broken image */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, rgba(16,12,11,0.55) 0 1px, transparent 1px 11px)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(80% 70% at 20% 10%, rgba(255,245,238,0.5), transparent 62%)`,
          transform: `rotate(${angle * 0.15}deg)`,
        }}
        aria-hidden
      />

      <div className="relative flex items-start justify-between p-4">
        <span className="rounded-full border border-[rgba(16,12,11,0.22)] bg-[rgba(255,245,238,0.72)] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[#100c0b]">
          asset missing
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[rgba(16,12,11,0.6)]">
          {slot.folder}/
        </span>
      </div>

      {!compact && (
        <div className="relative p-4">
          <p className="max-w-[34ch] text-[13px] font-medium leading-snug text-[#100c0b]">
            {slot.label}
          </p>
          <p className="mt-2 break-all rounded-md border border-[rgba(16,12,11,0.2)] bg-[rgba(255,245,238,0.66)] px-2 py-1.5 font-mono text-[10px] tracking-tight text-[#3a2a22]">
            {slot.required}
          </p>
        </div>
      )}
    </div>
  );
}
