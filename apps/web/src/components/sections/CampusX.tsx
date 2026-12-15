import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { CAMPUSX } from "@/lib/content";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 08 — CampusX.
 *
 * The Campus Ambassador program. What exists today is separated from what is
 * proposed for this redesign, with the distinction stated on the page.
 */
export function CampusX() {
  return (
    <SectionShell id="campusx" index={8} phase={3}>
      <SectionHead
        index={8}
        eyebrow="CampusX · Ambassadors"
        title={
          <>
            Run the fire <span className="fire-text">on your campus.</span>
          </>
        }
        lede={CAMPUSX.intro}
      />

      <ul className="mt-12 grid gap-x-10 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3" data-reveal>
        {CAMPUSX.points.map((p) => (
          <li key={p} className="flex gap-2.5 text-[13.5px] leading-relaxed text-[var(--env-text-soft)]">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-molten" strokeWidth={2} />
            {p}
          </li>
        ))}
      </ul>

      <div className="mt-16" data-reveal>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="editorial text-[20px] text-[var(--env-text)]">
            Ambassador dashboard
          </h3>
          <span className="label !text-[9.5px] rounded-full border border-[var(--env-line)] px-3 py-1">
            Proposed for this redesign
          </span>
        </div>
        <p className="mt-3 max-w-[70ch] text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
          {CAMPUSX.proposedNote}
        </p>

        <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] sm:grid-cols-2 lg:grid-cols-3">
          {CAMPUSX.proposedDashboard.map((d, i) => (
            <div
              key={d.n}
              className="bg-[color-mix(in_oklab,var(--env-surface)_68%,transparent)] p-6 backdrop-blur-md"
              data-reveal
              style={{ "--reveal-delay": `${(i % 3) * 70}ms` } as CSSProperties}
            >
              <span className="label tnum">{d.n}</span>
              <p className="mt-4 text-[14px] font-medium text-[var(--env-text)]">
                {d.title}
              </p>
              <p className="pretty mt-2 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                {d.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
