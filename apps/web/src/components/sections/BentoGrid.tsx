"use client";

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import {
  ArrowUpRight,
  Award,
  Brain,
  CalendarCheck,
  Flame,
  LineChart,
  Medal,
  Rocket,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { useInView } from "@/hooks/use-in-view";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 05 — The Fireblaze bento.
 *
 * An asymmetric bento grid for the parts of Fireblaze that matter most. Cards
 * are sized by importance rather than laid out as an even field: learning
 * progress is the hero tile, the rest fall back around it in a 12-column
 * mosaic. Every card carries a working interface component — an animated
 * progress ring, a live streak strip, a real leaderboard row, a floating tech
 * cluster — rather than a static screenshot.
 */

const RING_R = 52;
const RING_C = 2 * Math.PI * RING_R;

const TECH = [
  "Generative AI",
  "Data Science",
  "Analytics",
  "MERN Stack",
  "Python",
  "Power BI",
  "Machine Learning",
];

const STREAK = ["M", "T", "W", "T", "F", "S", "S"];
const STREAK_DONE = 5;

const BOARD = [
  { rank: 1, name: "Aarav M.", xp: "3,120" },
  { rank: 2, name: "Ishita R.", xp: "2,980" },
  { rank: 3, name: "You", xp: "2,480", you: true },
];

const CHALLENGES = { done: 4, total: 5 };

/** Shared bento tile — glass, full height, with an optional enter reveal. */
function Tile({
  className = "",
  children,
  style,
}: {
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`glass flex h-full flex-col rounded-[var(--radius-lg)] p-6 ${className}`}
      data-reveal
      style={style}
    >
      {children}
    </div>
  );
}

export function BentoGrid() {
  const [ringRef, ringIn] = useInView<HTMLDivElement>({ threshold: 0.3 });
  const [day, setDay] = useState(STREAK_DONE - 1);

  return (
    <SectionShell id="features" index={5} phase={1}>
      <SectionHead
        index={5}
        eyebrow="Inside Fireblaze"
        title={
          <>
            Everything you get, <span className="fire-text">in one system.</span>
          </>
        }
        lede="Programs, practice, community and career support are one connected experience — the same one you carry in the Fireblaze Learn app."
      />

      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[minmax(200px,auto)] sm:gap-5">
        {/* ------------------------------------------------ learning progress */}
        <div
          ref={ringRef}
          className="sm:col-span-2 lg:col-span-5 lg:row-span-2"
          data-reveal
        >
          <Tile className="items-start">
            <span className="label flex items-center gap-2">
              <Target className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
              Learning progress
            </span>

            <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-7 sm:flex-row sm:gap-9">
              <div className="relative grid h-[132px] w-[132px] shrink-0 place-items-center">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r={RING_R}
                    fill="none"
                    strokeWidth="9"
                    stroke="color-mix(in oklab, var(--env-text) 12%, transparent)"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={RING_R}
                    fill="none"
                    strokeWidth="9"
                    strokeLinecap="round"
                    stroke="url(#fb-ring)"
                    strokeDasharray={RING_C}
                    strokeDashoffset={ringIn ? RING_C * (1 - 0.68) : RING_C}
                    style={{
                      transition:
                        "stroke-dashoffset 1500ms var(--ease-cine)",
                    }}
                  />
                  <defs>
                    <linearGradient id="fb-ring" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ff852b" />
                      <stop offset="100%" stopColor="#d92e19" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute text-center">
                  <p className="tnum text-[30px] font-medium leading-none text-[var(--env-text)]">
                    68<span className="text-[15px]">%</span>
                  </p>
                  <p className="label mt-1 !text-[8.5px]">Complete</p>
                </div>
              </div>

              <div className="w-full">
                <h3 className="editorial text-[18px] text-[var(--env-text)]">
                  Generative AI — Cohort 6
                </h3>
                <p className="pretty mt-2 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                  Nine modules, each ending in a build. Your progress, XP and
                  badges follow you across the app.
                </p>
                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--env-text-soft)]">
                    <span>Module 6 of 9</span>
                    <span className="tnum">2,480 XP</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--env-glass-hi)_60%,transparent)]">
                    <div
                      className="h-full rounded-full bg-[linear-gradient(90deg,#ff852b,#d92e19)]"
                      style={{
                        width: ringIn ? "68%" : "0%",
                        transition: "width 1500ms var(--ease-cine)",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Tile>
        </div>

        {/* ------------------------------------------------ AI & programmes */}
        <div className="lg:col-span-4" data-reveal>
          <Tile>
            <span className="label flex items-center gap-2">
              <Brain className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
              AI & technology programs
            </span>
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
              Eight career tracks built on the tools teams use now.
            </p>
            <div className="mt-4 flex flex-1 flex-wrap content-start gap-1.5">
              {TECH.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-[var(--env-line)] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--env-text-soft)]"
                >
                  {t}
                </span>
              ))}
            </div>
          </Tile>
        </div>

        {/* ------------------------------------------------- daily challenges */}
        <div className="lg:col-span-3" data-reveal>
          <Tile className="justify-between">
            <span className="label flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
              Daily challenges
            </span>
            <p className="tnum mt-3 text-[34px] font-medium leading-none text-[var(--env-text)]">
              {CHALLENGES.done}
              <span className="text-[16px] text-[var(--env-text-soft)]">
                /{CHALLENGES.total}
              </span>
            </p>
            <div className="mt-4 flex gap-1.5">
              {Array.from({ length: CHALLENGES.total }).map((_, i) => (
                <span
                  key={i}
                  className={
                    i < (ringIn ? CHALLENGES.done : 0)
                      ? "h-1.5 flex-1 rounded-full bg-[linear-gradient(90deg,#ff852b,#d92e19)] transition-colors duration-700"
                      : "h-1.5 flex-1 rounded-full bg-[color-mix(in_oklab,var(--env-text)_12%,transparent)]"
                  }
                />
              ))}
            </div>
          </Tile>
        </div>

        {/* ------------------------------------------------ student community */}
        <div className="lg:col-span-4" data-reveal>
          <Tile>
            <span className="label flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
              Student community
            </span>
            <p className="tnum mt-3 text-[30px] font-medium leading-none text-[var(--env-text)]">
              10,000+
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
              A free tech community across Nagpur and online — ask, share and
              build together.
            </p>
          </Tile>
        </div>

        {/* ------------------------------------------------------- hackathons */}
        <div className="lg:col-span-3" data-reveal>
          <Tile className="justify-between">
            <span className="label flex items-center gap-2">
              <Rocket className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
              Hackathons
            </span>
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
              Ideathons and build sprints inside the app — filter by city and
              mode.
            </p>
            <span className="label mt-3 border-t border-[var(--env-line)] pt-3">
              Live in-app
            </span>
          </Tile>
        </div>

        {/* ----------------------------------------------- career opportunities */}
        <div className="lg:col-span-4" data-reveal>
          <Tile>
            <span className="label flex items-center gap-2">
              <LineChart className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
              Career opportunities
            </span>
            <ul className="mt-4 space-y-2">
              {BOARD.map((row) => (
                <li
                  key={row.rank}
                  className={
                    row.you
                      ? "flex items-center gap-2.5 rounded-lg bg-[color-mix(in_oklab,var(--env-accent)_14%,transparent)] px-2 py-1.5"
                      : "flex items-center gap-2.5 px-2 py-1.5"
                  }
                >
                  <span className="tnum w-4 font-mono text-[10px] text-[var(--env-text-soft)]">
                    {row.rank}
                  </span>
                  <span className="flex-1 text-[12px] text-[var(--env-text)]">
                    {row.name}
                  </span>
                  <span className="tnum font-mono text-[10px] text-[var(--env-text-soft)]">
                    {row.xp}
                  </span>
                </li>
              ))}
            </ul>
            <p className="label mt-4 border-t border-[var(--env-line)] pt-3">
              39+ companies hiring alumni
            </p>
          </Tile>
        </div>

        {/* -------------------------------------------------- campus ambassador */}
        <div className="lg:col-span-3" data-reveal>
          <Tile className="justify-between">
            <span className="label flex items-center gap-2">
              <Award className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
              Campus ambassador
            </span>
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
              Lead your campus, run events and earn recognition inside the app.
            </p>
            <MagneticButton
              href="/community"
              variant="outline"
              size="sm"
              className="mt-3 self-start"
            >
              Learn more
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </MagneticButton>
          </Tile>
        </div>

        {/* ------------------------------------------------ student achievements */}
        <div className="lg:col-span-5" data-reveal>
          <Tile className="justify-between">
            <span className="label flex items-center gap-2">
              <Trophy className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
              Real student achievements
            </span>

            <div className="mt-4 flex items-center gap-5">
              {/* 3D achievement badge — a rotating sheen ring over a medallion */}
              <div className="relative grid h-[86px] w-[86px] shrink-0 place-items-center">
                <span
                  className="absolute inset-0 rounded-full animate-spin [animation-duration:9s]"
                  style={{
                    background:
                      "conic-gradient(from 0deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.75) 40deg, rgba(255,255,255,0) 120deg, rgba(255,255,255,0) 360deg)",
                    mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
                    WebkitMask:
                      "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
                  }}
                  aria-hidden
                />
                <span
                  className="grid h-[74px] w-[74px] place-items-center rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 34% 28%, #ffd9b8 0%, #ff852b 44%, #d92e19 100%)",
                    boxShadow:
                      "0 16px 34px -14px rgba(217,46,25,0.6), inset 0 1px 0 rgba(255,255,255,0.5)",
                  }}
                >
                  <Medal className="h-7 w-7 text-white" strokeWidth={1.75} />
                </span>
              </div>

              <p className="pretty text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                Badges, streaks and completed capstones are proof of work — shown
                to employers before the interview, not after.
              </p>
            </div>

            <div className="mt-4 flex items-center gap-4 border-t border-[var(--env-line)] pt-3">
              <span className="label flex items-center gap-2">
                <Flame className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
                Weekly streak
              </span>
              <div className="flex items-center gap-1.5">
                {STREAK.map((d, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDay(i)}
                    aria-label={`Day ${d}`}
                    className="group flex flex-col items-center gap-1"
                  >
                    <span className="font-mono text-[8px] text-[var(--env-text-soft)]">
                      {d}
                    </span>
                    <span
                      className={
                        i < STREAK_DONE
                          ? `h-5 w-5 rounded-md bg-[linear-gradient(160deg,#ff852b,#d92e19)] transition-transform duration-300 ${
                              day === i ? "scale-110" : "group-hover:scale-105"
                            }`
                          : `h-5 w-5 rounded-md border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_45%,transparent)] transition-transform duration-300 ${
                              day === i ? "scale-110" : "group-hover:scale-105"
                            }`
                      }
                    />
                  </button>
                ))}
              </div>
              <span className="label ml-auto hidden items-center gap-1.5 sm:flex">
                <CalendarCheck className="h-3.5 w-3.5 text-[var(--env-accent)]" strokeWidth={2} />
                {STREAK_DONE}-day
              </span>
            </div>
          </Tile>
        </div>
      </div>
    </SectionShell>
  );
}
