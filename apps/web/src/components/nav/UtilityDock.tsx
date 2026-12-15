"use client";

import { useSyncExternalStore } from "react";
import { ArrowUp, MessageCircle, Phone } from "lucide-react";
import { CONTACT } from "@/lib/site";
import { sceneStore } from "@/lib/scene-store";
import { scrollToTarget } from "@/lib/lenis";
import { menuStore } from "@/lib/ui";
import { cn } from "@/lib/utils";

const digits = (s: string) => s.replace(/[^\d]/g, "");

/**
 * The bottom-right utility dock: reach Fireblaze on WhatsApp or a call from any
 * point on the page, and return to the top once the page has moved.
 */
export default function UtilityDock() {
  const { section } = useSyncExternalStore(
    sceneStore.subscribe,
    sceneStore.get,
    sceneStore.server,
  );
  const menuOpen = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.get,
    menuStore.server,
  );

  const phone = digits(CONTACT.primaryPhone);
  const whatsapp = `https://wa.me/${phone}`;
  const showTop = section > 0;

  const base =
    "grid h-11 w-11 place-items-center rounded-full border border-[rgba(255,245,238,0.14)] bg-obsidian text-porcelain shadow-[0_16px_34px_-20px_rgba(16,12,11,0.75)] transition-all duration-400 [transition-timing-function:var(--ease-cine)] hover:bg-[#231b18]";

  return (
    <div
      className={cn(
        "fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2.5 transition-all duration-500 [transition-timing-function:var(--ease-cine)] sm:bottom-6 sm:right-7",
        menuOpen
          ? "pointer-events-none translate-y-3 opacity-0"
          : "opacity-100",
      )}
    >
      <button
        type="button"
        onClick={() => scrollToTarget(0, { duration: 1.25 })}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        className={cn(
          base,
          showTop
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-2 opacity-0",
        )}
      >
        <ArrowUp className="h-4 w-4" strokeWidth={1.9} />
      </button>

      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message Fireblaze on WhatsApp"
        className={base}
      >
        <MessageCircle className="h-4 w-4" strokeWidth={1.9} />
      </a>

      <a
        href={`tel:${phone}`}
        aria-label="Call Fireblaze"
        className={base}
      >
        <Phone className="h-4 w-4" strokeWidth={1.9} />
      </a>
    </div>
  );
}
