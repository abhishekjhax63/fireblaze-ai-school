"use client";

import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  Award,
  CalendarDays,
  Flame,
  Trophy,
  Zap,
} from "lucide-react";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const LEADERBOARD = [
  { rank: 1, name: "Aarav M.", xp: "3,120", city: "Pune" },
  { rank: 2, name: "Ishita R.", xp: "2,980", city: "Nagpur" },
  { rank: 3, name: "You", xp: "2,480", city: "Mumbai", you: true },
];

const STREAK = ["M", "T", "W", "T", "F", "S", "S"];
const STREAK_DONE = 5;

/**
 * A scroll-driven 3D showcase of the Fireblaze Learn app.
 *
 * Built with CSS 3D transforms (no second WebGL canvas) so it stays cheap next
 * to the single persistent globe. As the section travels through the viewport
 * the interface explodes — the XP card separates, the streak calendar floats
 * forward, the leaderboard rises onto a secondary glass layer and the
 * achievement badge rotates out — then reassembles. Fully reversible, and it
 * settles into a static exploded pose under reduced motion.
 */
export function PhoneShowcase() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const xp = useRef<HTMLDivElement>(null);
  const streak = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const loop = () => {
      const el = wrap.current;
      if (el && stage.current) {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = clamp01((vh - r.top) / (vh + r.height * 0.9));

        // explode on the way in, reassemble on the way out
        const e = reduced
          ? 0.35
          : Math.min(smoothstep(0.16, 0.5, p), 1 - smoothstep(0.72, 0.95, p));

        // subtle 3D tilt that eases flat as it assembles
        stage.current.style.transform = `rotateX(${(1 - e) * 6 + 3}deg) rotateY(${(1 - e) * -12 - 6}deg)`;

        if (xp.current) {
          xp.current.style.transform = `translate3d(${e * -18}px, ${e * -96}px, ${e * 70}px)`;
          xp.current.style.opacity = String(0.92 + e * 0.08);
        }
        if (streak.current) {
          streak.current.style.transform = `translate3d(${e * -124}px, ${e * 26}px, ${e * 96}px) rotateY(${e * 16}deg)`;
        }
        if (board.current) {
          board.current.style.transform = `translate3d(${e * 132}px, ${e * 8}px, ${e * 44}px) rotateY(${e * -18}deg)`;
        }
        if (badge.current) {
          badge.current.style.transform = `translate3d(${e * 46}px, ${e * -158}px, ${e * 150}px) rotateY(${e * 210}deg) rotateZ(${e * -12}deg)`;
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={wrap}
      className="relative mx-auto w-full"
      style={{ perspective: "1400px" }}
    >
      <div
        ref={stage}
        className="relative mx-auto h-[540px] w-[268px] sm:h-[600px] sm:w-[298px]"
        style={{ transformStyle: "preserve-3d", willChange: "transform" }}
      >
        {/* ------------------------------------------------ phone shell */}
        <div
          className="absolute inset-0 rounded-[42px] border border-[rgba(255,255,255,0.85)] shadow-[0_50px_120px_-40px_rgba(191,92,32,0.5)]"
          style={{
            background:
              "linear-gradient(150deg, #fff7ee 0%, #ffe9d7 46%, #f4d6bd 100%)",
            transform: "translateZ(0px)",
          }}
        >
          {/* screen */}
          <div className="absolute inset-[9px] overflow-hidden rounded-[34px] bg-[linear-gradient(180deg,#fff8ef_0%,#fff1e2_60%,#ffead6_100%)]">
            {/* pointer-reactive glass sheen */}
            <div
              className="pointer-events-none absolute inset-0 z-30 opacity-[0.5]"
              style={{
                background:
                  "linear-gradient(112deg, transparent 34%, rgba(255,255,255,0.7) 49%, transparent 60%)",
              }}
              aria-hidden
            />
            {/* dynamic island */}
            <div className="absolute left-1/2 top-2.5 z-30 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-[#2a1208]" />

            {/* app: header */}
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-9">
              <div>
                <p className="font-mono text-[8.5px] uppercase tracking-[0.26em] text-[#8a6f5e]">
                  Fireblaze Learn
                </p>
                <p className="mt-1 text-[15px] font-medium text-[#111111]">
                  Good evening
                </p>
              </div>
              <span className="grid h-8 w-8 place-items-center rounded-full border border-white/70 bg-white/55 text-[11px] text-[#554238] backdrop-blur-md">
                AK
              </span>
            </div>

            {/* app: hero streak strip */}
            <div className="absolute inset-x-5 top-[92px] flex items-center gap-3 rounded-2xl border border-white/70 bg-white/50 p-3 shadow-[0_10px_30px_-18px_rgba(191,92,32,0.5)] backdrop-blur-md">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(160deg,#ff852b,#d73b17)] text-white shadow-[0_8px_18px_-8px_rgba(215,59,23,0.8)]">
                <Flame className="h-4 w-4" strokeWidth={2} />
              </span>
              <div className="flex-1">
                <p className="text-[12px] font-medium text-[#111111]">
                  5-day streak
                </p>
                <p className="text-[10px] text-[#8a6f5e]">
                  Keep it alive today
                </p>
              </div>
            </div>

            {/* app: tab bar */}
            <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/60 bg-[rgba(255,248,239,0.72)] px-4 pb-4 pt-3 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                {["Home", "Arena", "Learn", "Career"].map((t, i) => (
                  <span
                    key={t}
                    className={
                      i === 0
                        ? "font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#111111]"
                        : "font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#a08a7b]"
                    }
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------ fragment · XP card */}
        <div
          ref={xp}
          className="glass-deep absolute left-4 top-[150px] z-20 w-[196px] rounded-2xl p-3.5"
          style={{ transformStyle: "preserve-3d", willChange: "transform" }}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--env-text-soft)]">
              <Zap className="h-3 w-3 text-molten" strokeWidth={2} />
              Experience
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--env-text-soft)]">
              Lv 12
            </span>
          </div>
          <p className="tnum mt-2 text-[26px] font-medium leading-none text-[var(--env-text)]">
            2,480
            <span className="ml-1 text-[11px] font-normal text-[var(--env-text-soft)]">
              XP
            </span>
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--env-glass-hi)_60%,transparent)]">
            <div className="h-full w-[68%] rounded-full bg-[linear-gradient(90deg,#ff852b,#d92e19)]" />
          </div>
          <p className="mt-2 text-[10.5px] text-[var(--env-text-soft)]">
            520 XP to Nova tier
          </p>
        </div>

        {/* -------------------------------------- fragment · streak grid */}
        <div
          ref={streak}
          className="glass absolute left-[76px] top-[266px] z-20 w-[196px] rounded-2xl p-3.5"
          style={{ transformStyle: "preserve-3d", willChange: "transform" }}
        >
          <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--env-text-soft)]">
            <CalendarDays className="h-3 w-3 text-molten" strokeWidth={2} />
            This week
          </span>
          <div className="mt-3 flex items-center justify-between">
            {STREAK.map((d, i) => (
              <span key={i} className="flex flex-col items-center gap-1.5">
                <span className="font-mono text-[8px] text-[var(--env-text-soft)]">
                  {d}
                </span>
                <span
                  className={
                    i < STREAK_DONE
                      ? "h-6 w-6 rounded-lg bg-[linear-gradient(160deg,#ff852b,#d92e19)]"
                      : "h-6 w-6 rounded-lg border border-[var(--env-glass-border)] bg-[color-mix(in_oklab,var(--env-glass-hi)_45%,transparent)]"
                  }
                />
              </span>
            ))}
          </div>
        </div>

        {/* ----------------------------------- fragment · leaderboard */}
        <div
          ref={board}
          className="glass-soft absolute left-[18px] top-[386px] z-20 w-[228px] rounded-2xl p-3.5"
          style={{ transformStyle: "preserve-3d", willChange: "transform" }}
        >
          <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--env-text-soft)]">
            <Trophy className="h-3 w-3 text-molten" strokeWidth={2} />
            City league · Pune
          </span>
          <ul className="mt-3 space-y-1.5">
            {LEADERBOARD.map((row) => (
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
                <span className="flex-1 text-[11px] text-[var(--env-text)]">
                  {row.name}
                </span>
                <span className="tnum font-mono text-[10px] text-[var(--env-text-soft)]">
                  {row.xp}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* ------------------------------------- fragment · achievement */}
        <div
          ref={badge}
          className="absolute left-[196px] top-[104px] z-30 grid h-[76px] w-[76px] place-items-center rounded-full"
          style={{
            transformStyle: "preserve-3d",
            willChange: "transform",
            background:
              "radial-gradient(circle at 34% 28%, #ffd9b8 0%, #ff852b 42%, #d92e19 100%)",
            boxShadow:
              "0 18px 42px -14px rgba(217,46,25,0.7), inset 0 1px 0 rgba(255,255,255,0.5)",
          }}
        >
          <span
            className="grid h-[62px] w-[62px] place-items-center rounded-full border border-white/45"
            style={{ background: "rgba(120,36,12,0.26)" }}
          >
            <Award className="h-7 w-7 text-white" strokeWidth={1.75} />
          </span>
        </div>
      </div>

      {/* caption rail */}
      <div className="mt-9 flex items-center justify-center gap-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--env-text-soft)]">
          Scroll to open the interface
        </span>
        <ArrowUpRight
          className="h-3.5 w-3.5 text-[var(--env-accent)]"
          strokeWidth={2}
        />
      </div>
    </div>
  );
}
