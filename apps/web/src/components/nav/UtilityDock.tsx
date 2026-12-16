"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { TICKER } from "@/lib/content";
import { CONTACT } from "@/lib/site";
import { menuStore } from "@/lib/ui";
import { cn } from "@/lib/utils";

const digits = (s: string) => s.replace(/[^\d]/g, "");

/**
 * The bottom-right corner, matching the reference.
 *
 * A compact white information strip with a small orange-red "NOW" label and a
 * working close button, carrying verified Fireblaze updates on a continuous
 * horizontal loop. A single round WhatsApp action sits above it — the page's
 * one persistent contact affordance. On a phone the strip shrinks to a single
 * compact line so it never overlaps the section navigator on the left.
 */
export default function UtilityDock() {
  const menuOpen = useSyncExternalStore(
    menuStore.subscribe,
    menuStore.get,
    menuStore.server,
  );
  const [dismissed, setDismissed] = useState(false);

  const phone = digits(CONTACT.primaryPhone);
  const whatsapp = `https://wa.me/${phone}`;

  // One continuous statement, repeated so the marquee can loop seamlessly.
  const line = TICKER.join("      •      ");

  return (
    <div
      className={cn(
        "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 flex flex-col items-end gap-2.5 transition-all duration-500 [transition-timing-function:var(--ease-cine)] sm:bottom-6 sm:right-7",
        menuOpen
          ? "pointer-events-none translate-y-3 opacity-0"
          : "opacity-100",
      )}
    >
      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message Fireblaze on WhatsApp"
        className="grid h-11 w-11 place-items-center rounded-full bg-[#111111] text-white shadow-[0_18px_40px_-20px_rgba(80,28,10,0.7)] transition-transform duration-300 [transition-timing-function:var(--ease-cine)] hover:-translate-y-0.5"
      >
        <MessageCircle className="h-4 w-4" strokeWidth={1.9} />
      </a>

      {!dismissed && (
        <div className="flex max-w-[58vw] items-stretch overflow-hidden rounded-[12px] bg-white shadow-[0_20px_44px_-26px_rgba(80,28,10,0.6)] sm:max-w-[520px]">
          <span className="flex shrink-0 items-center gap-1.5 bg-[#d73b17] px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
            Now
            <ArrowRight className="h-3 w-3" strokeWidth={2.4} />
          </span>

          <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
            <div className="fb-ticker flex whitespace-nowrap">
              <span className="px-4 text-[12px] text-[#111111] sm:text-[12.5px]">
                {line}
              </span>
              <span
                aria-hidden
                className="px-4 text-[12px] text-[#111111] sm:text-[12.5px]"
              >
                {line}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss updates"
            className="grid w-9 shrink-0 place-items-center bg-white text-[#111111] transition-colors duration-200 hover:bg-[#fff0de]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        </div>
      )}
    </div>
  );
}
