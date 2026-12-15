"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  PROGRAM_CATEGORIES,
  PROGRAMS,
  type ProgramCategory,
} from "@/lib/programs";
import { cn } from "@/lib/utils";
import { ProgramCard } from "./ProgramCard";

type Filter = "All" | ProgramCategory;
const FILTERS: Filter[] = ["All", ...PROGRAM_CATEGORIES];

/**
 * Program index with live search and category filtering. Matching runs across
 * name, summary, badge and the tool stack, so a search for "Power BI" or
 * "Python" finds the right programs.
 */
export function ProgramExplorer() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Filter>("All");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return PROGRAMS.filter((p) => {
      if (cat !== "All" && p.category !== cat) return false;
      if (!needle) return true;
      return [p.name, p.shortName, p.summary, p.badge, ...p.stack]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [q, cat]);

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-[var(--env-line)] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <label className="glass flex h-12 w-full items-center gap-3 rounded-full px-5 lg:max-w-[380px]">
          <Search className="h-4 w-4 shrink-0 text-[var(--env-text-soft)]" strokeWidth={1.75} />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search programs, tools or roles"
            className="w-full bg-transparent text-[14px] text-[var(--env-text)] outline-none placeholder:text-[var(--env-text-soft)]"
            aria-label="Search programs"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = f === cat;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setCat(f)}
                className={cn(
                  "rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300",
                  active
                    ? "border-molten bg-molten text-white"
                    : "border-[var(--env-line)] text-[var(--env-text-soft)] hover:border-[var(--env-text)] hover:text-[var(--env-text)]",
                )}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      <p className="label mt-6">
        {list.length} {list.length === 1 ? "program" : "programs"}
      </p>

      {list.length > 0 ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <div key={p.slug} className="h-full">
              <ProgramCard program={p} featured={p.flagship} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-[var(--radius-lg)] border border-dashed border-[var(--env-line)] p-16 text-center">
          <p className="text-[15px] text-[var(--env-text)]">
            No program matches that search.
          </p>
          <p className="mt-2 text-[13px] text-[var(--env-text-soft)]">
            Try a tool name like &ldquo;Python&rdquo; or clear the filters.
          </p>
        </div>
      )}
    </div>
  );
}
