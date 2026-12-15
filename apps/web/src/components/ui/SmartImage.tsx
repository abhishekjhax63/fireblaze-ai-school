import Image from "next/image";
import { asset, type AssetKey } from "@/lib/assets";
import { cn } from "@/lib/utils";

/**
 * Resolves an asset slot. If the photograph has been supplied it renders it
 * through next/image (responsive AVIF/WebP, lazy by default); if not, it
 * renders nothing — no placeholder, no broken image.
 */
export function SmartImage({
  assetKey,
  className,
  imgClassName,
  sizes = "100vw",
  priority = false,
  compact = false,
  objectPosition = "center",
}: {
  assetKey: AssetKey;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  compact?: boolean;
  objectPosition?: string;
}) {
  const slot = asset(assetKey);

  if (!slot.src) {
    return null;
  }

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ aspectRatio: slot.ratio }}
    >
      <Image
        src={slot.src}
        alt={slot.label}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imgClassName)}
        style={{ objectPosition }}
      />
    </div>
  );
}
