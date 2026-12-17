"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { TICKER } from "@/lib/content";
import { CONTACT } from "@/lib/site";
import { menuStore } from "@/lib/ui";
import { cn } from "@/lib/utils";

const digits = (s: string) => s.replace(/[^\d]/g, "");

/** A dismissal lasts the browser session — the strip stays out of the way once
 *  the reader has closed it, and returns on the next visit rather than
 *  disappearing permanently. */
const DISMISS_KEY = "fb.ticker.dismissed.v1";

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

  // Read the session dismissal after mount so the server-rendered markup and
  // the first client render agree.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") setDismissed(true);
    } catch {
      /* storage unavailable — the strip simply keeps rendering */
    }
  }, []);

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* storage unavailable — the dismissal still applies for this render */
    }
  };

  const phone = digits(CONTACT.primaryPhone);
  const whatsapp = `https://wa.me/${phone}`;

  // One continuous statement, repeated so the marquee can loop seamlessly.
  const line = TICKER.join("      •      ");

  return (
    <div
      className={cn(
        "fb-float fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 flex flex-col items-end gap-2 sm:bottom-6 sm:right-7",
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
        className="grid h-10 w-10 place-items-center rounded-full bg-[#111111] text-white shadow-[0_18px_40px_-20px_rgba(80,28,10,0.7)] transition-transform duration-300 [transition-timing-function:var(--ease-cine)] hover:-translate-y-0.5 sm:h-11 sm:w-11"
      >
        <MessageCircle className="h-4 w-4" strokeWidth={1.9} />
      </a>

      {!dismissed && (
        <div className="flex max-w-[64vw] items-stretch overflow-hidden rounded-full bg-white shadow-[0_20px_44px_-26px_rgba(80,28,10,0.6)] ring-1 ring-[rgba(80,28,10,0.06)] sm:max-w-[440px]">
          <span className="flex shrink-0 items-center gap-1 bg-[#d73b17] px-2.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white">
            Now
            <ArrowRight className="h-2.5 w-2.5" strokeWidth={2.4} />
          </span>

          <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
            <div className="fb-ticker flex whitespace-nowrap">
              <span className="px-3.5 py-1.5 text-[11.5px] leading-none text-[#111111] sm:text-[12px]">
                {line}
              </span>
              <span
                aria-hidden
                className="px-3.5 py-1.5 text-[11.5px] leading-none text-[#111111] sm:text-[12px]"
              >
                {line}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss updates for this session"
            className="grid w-8 shrink-0 place-items-center bg-white text-[#111111] transition-colors duration-200 hover:bg-[#fff0de]"
          >
            <X className="h-3 w-3" strokeWidth={2.2} />
          </button>
        </div>
      )}
    </div>
  );
}
