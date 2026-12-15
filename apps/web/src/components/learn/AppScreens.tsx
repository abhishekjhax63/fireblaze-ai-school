"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import {
  Award,
  Bell,
  Bookmark,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Flame,
  GraduationCap,
  Home,
  MessageSquare,
  PlayCircle,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TabId = "home" | "arena" | "learn" | "community" | "career";

const TABS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "arena", label: "Arena", icon: Trophy },
  { id: "learn", label: "Learn", icon: GraduationCap },
  { id: "community", label: "Community", icon: Users },
  { id: "career", label: "Career", icon: Briefcase },
];

/** A single frosted-cream card inside the app. */
function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/70 bg-white/50 p-3.5 shadow-[0_14px_34px_-24px_rgba(191,92,32,0.5)] backdrop-blur-md",
        className,
      )}
    >
      {children}
    </div>
  );
}

const STREAK = ["M", "T", "W", "T", "F", "S", "S"];

function HomeScreen() {
  return (
    <div className="space-y-3">
      <Card className="flex items-center gap-3">
        <div className="flex-1">
          <p className="text-[11px] text-[#8a6f5e]">Good evening, Aarav</p>
          <p className="mt-0.5 text-[13px] font-medium text-[#111111]">
            Continue where you left off
          </p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[linear-gradient(160deg,#ff852b,#d73b17)] text-white shadow-[0_8px_18px_-8px_rgba(215,59,23,0.8)]">
          <PlayCircle className="h-4 w-4" strokeWidth={2} />
        </span>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
            <Zap className="h-3 w-3 text-molten" strokeWidth={2} /> XP balance
          </span>
          <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
            Lv 12
          </span>
        </div>
        <p className="tnum mt-1.5 text-[22px] font-medium leading-none text-[#111111]">
          2,480
        </p>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[rgba(42,18,8,0.1)]">
          <div className="h-full w-[68%] rounded-full bg-[linear-gradient(90deg,#ff852b,#d73b17)]" />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <span className="flex items-center gap-1.5 text-[10px] text-[#8a6f5e]">
            <Flame className="h-3.5 w-3.5 text-molten" strokeWidth={2} /> Streak
          </span>
          <p className="tnum mt-1.5 text-[18px] font-medium text-[#111111]">
            5 days
          </p>
        </Card>
        <Card>
          <span className="flex items-center gap-1.5 text-[10px] text-[#8a6f5e]">
            <Award className="h-3.5 w-3.5 text-molten" strokeWidth={2} /> Badges
          </span>
          <p className="tnum mt-1.5 text-[18px] font-medium text-[#111111]">
            12 / 33
          </p>
        </Card>
      </div>

      <Card>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
          This week
        </span>
        <div className="mt-2.5 flex items-center justify-between">
          {STREAK.map((d, i) => (
            <span key={i} className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "h-5 w-5 rounded-md",
                  i < 5
                    ? "bg-[linear-gradient(160deg,#ff852b,#d73b17)]"
                    : "border border-white/70 bg-white/45",
                )}
              />
              <span className="font-mono text-[7px] text-[#a08a7b]">{d}</span>
            </span>
          ))}
        </div>
      </Card>

      <Card className="flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/55 text-[#554238]">
          <CalendarDays className="h-4 w-4" strokeWidth={2} />
        </span>
        <div className="flex-1">
          <p className="text-[11.5px] font-medium text-[#111111]">
            Hackathon · Nagpur
          </p>
          <p className="text-[9.5px] text-[#8a6f5e]">Starts in 2 days</p>
        </div>
        <ChevronRight className="h-4 w-4 text-[#a08a7b]" strokeWidth={2} />
      </Card>
    </div>
  );
}

function ArenaScreen() {
  const leagues = ["Ember", "Flame", "Blaze", "Inferno", "Nova", "Phoenix"];
  return (
    <div className="space-y-3">
      <Card className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[linear-gradient(160deg,#ff852b,#d73b17)] text-white shadow-[0_8px_18px_-8px_rgba(215,59,23,0.8)]">
          <Trophy className="h-5 w-5" strokeWidth={2} />
        </span>
        <div className="flex-1">
          <p className="text-[12.5px] font-medium text-[#111111]">
            Current league
          </p>
          <p className="text-[10px] text-[#8a6f5e]">Blaze · 68% to Inferno</p>
        </div>
      </Card>

      <Card>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
          Ladder
        </span>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {leagues.map((l, i) => (
            <span
              key={l}
              className={cn(
                "rounded-full px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.14em]",
                i === 2
                  ? "bg-[linear-gradient(160deg,#ff852b,#d73b17)] text-white"
                  : "border border-white/70 text-[#8a6f5e]",
              )}
            >
              {l}
            </span>
          ))}
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[rgba(42,18,8,0.1)]">
          <div className="h-full w-[68%] rounded-full bg-[linear-gradient(90deg,#ff852b,#d73b17)]" />
        </div>
      </Card>

      <Card>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
          Weekly challenge
        </span>
        <p className="mt-1.5 text-[11.5px] text-[#111111]">
          4 of 7 daily challenges complete
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[rgba(42,18,8,0.1)]">
          <div className="h-full w-[57%] rounded-full bg-[linear-gradient(90deg,#ff852b,#d73b17)]" />
        </div>
      </Card>

      <Card>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
          City leaderboard · Pune
        </span>
        <ul className="mt-2 space-y-1.5">
          {[
            ["1", "Aarav M.", "3,120"],
            ["2", "Ishita R.", "2,980"],
            ["3", "You", "2,480"],
          ].map(([r, n, xp]) => (
            <li
              key={r}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2 py-1.5",
                n === "You" && "bg-[color-mix(in_oklab,#ff591f_16%,transparent)]",
              )}
            >
              <span className="tnum w-3 font-mono text-[10px] text-[#a08a7b]">
                {r}
              </span>
              <span className="flex-1 text-[11px] text-[#111111]">{n}</span>
              <span className="tnum font-mono text-[10px] text-[#8a6f5e]">
                {xp}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function LearnScreen() {
  return (
    <div className="space-y-3">
      {[
        { t: "Python for Data Science", p: 72 },
        { t: "SQL & Analytics", p: 45 },
        { t: "Intro to Machine Learning", p: 12 },
      ].map((c) => (
        <Card key={c.t}>
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/55 text-[#554238]">
              <PlayCircle className="h-4 w-4" strokeWidth={2} />
            </span>
            <div className="flex-1">
              <p className="text-[11.5px] font-medium text-[#111111]">{c.t}</p>
              <p className="text-[9.5px] text-[#8a6f5e]">{c.p}% complete</p>
            </div>
            <Bookmark className="h-4 w-4 text-[#a08a7b]" strokeWidth={2} />
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[rgba(42,18,8,0.1)]">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#ff852b,#d73b17)]"
              style={{ width: `${c.p}%` }}
            />
          </div>
        </Card>
      ))}

      <div className="grid grid-cols-3 gap-3">
        {[
          { i: CheckCircle2, l: "Quizzes" },
          { i: GraduationCap, l: "Assignments" },
          { i: Bookmark, l: "Saved" },
        ].map(({ i: Icon, l }) => (
          <Card key={l} className="flex flex-col items-center gap-1.5 py-3">
            <Icon className="h-4 w-4 text-molten" strokeWidth={2} />
            <span className="text-[9.5px] text-[#8a6f5e]">{l}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CommunityScreen() {
  return (
    <div className="space-y-3">
      <Card className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/55 text-[#554238]">
          <MessageSquare className="h-4 w-4" strokeWidth={2} />
        </span>
        <div className="flex-1">
          <p className="text-[11.5px] font-medium text-[#111111]">
            How do I optimise this SQL join?
          </p>
          <p className="text-[9.5px] text-[#8a6f5e]">6 answers · accepted</p>
        </div>
      </Card>

      <Card className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/55 text-[#554238]">
          <CalendarDays className="h-4 w-4" strokeWidth={2} />
        </span>
        <div className="flex-1">
          <p className="text-[11.5px] font-medium text-[#111111]">
            Ideathon · online
          </p>
          <p className="text-[9.5px] text-[#8a6f5e]">Registrations open</p>
        </div>
      </Card>

      <Card>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
          Campus Ambassador
        </span>
        <p className="mt-1.5 text-[11.5px] text-[#111111]">
          Host workshops &amp; hackathons on your campus
        </p>
        <button className="mt-2.5 w-full rounded-lg bg-[linear-gradient(160deg,#ff852b,#d73b17)] py-2 text-[10.5px] font-medium text-white shadow-[0_8px_18px_-8px_rgba(215,59,23,0.8)]">
          Apply now
        </button>
      </Card>
    </div>
  );
}

function CareerScreen() {
  return (
    <div className="space-y-3">
      <Card>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
          Recommended roles
        </span>
        <div className="mt-2 space-y-2.5">
          {[
            ["Data Analyst Intern", "82% skill match"],
            ["Junior ML Engineer", "71% skill match"],
          ].map(([t, m]) => (
            <div key={t} className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/55 text-[#554238]">
                <Briefcase className="h-4 w-4" strokeWidth={2} />
              </span>
              <div className="flex-1">
                <p className="text-[11px] font-medium text-[#111111]">{t}</p>
                <p className="text-[9px] text-[#8a6f5e]">{m}</p>
              </div>
              <span className="rounded-full bg-white/55 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-[#554238]">
                Open
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#8a6f5e]">
          Applications
        </span>
        <div className="mt-2 flex items-center justify-between text-[10.5px] text-[#111111]">
          <span>3 in progress</span>
          <span className="text-[#8a6f5e]">1 interview</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[rgba(42,18,8,0.1)]">
          <div className="h-full w-[45%] rounded-full bg-[linear-gradient(90deg,#ff852b,#d73b17)]" />
        </div>
      </Card>

      <Card className="flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/55 text-[#554238]">
          <Award className="h-4 w-4" strokeWidth={2} />
        </span>
        <div className="flex-1">
          <p className="text-[11px] font-medium text-[#111111]">Skill profile</p>
          <p className="text-[9px] text-[#8a6f5e]">
            Skill Passport · on the roadmap
          </p>
        </div>
      </Card>
    </div>
  );
}

const SCREENS: Record<TabId, () => ReactElement> = {
  home: HomeScreen,
  arena: ArenaScreen,
  learn: LearnScreen,
  community: CommunityScreen,
  career: CareerScreen,
};

/**
 * Fireblaze Learn — the app redesigned in the same orange-and-ivory system.
 *
 * Rather than a repetitive card grid, this presents the five real app screens
 * (Home, Arena, Learn, Community, Career) inside a device, with a floating
 * frosted-cream bottom navigation bar whose active indicator glides between
 * items. Content mirrors the shipped application; the Skill Passport stays
 * labelled as roadmap, not shipped.
 */
export function AppScreens() {
  const [active, setActive] = useState<TabId>("home");
  const Screen = SCREENS[active];
  const activeIndex = TABS.findIndex((t) => t.id === active);

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      {/* ------------------------------------------------------------- device */}
      <div className="mx-auto w-full max-w-[300px]">
        <div
          className="relative h-[600px] rounded-[42px] border border-[rgba(255,255,255,0.85)] shadow-[0_50px_120px_-40px_rgba(191,92,32,0.5)]"
          style={{
            background:
              "linear-gradient(150deg, #fff7ee 0%, #ffe9d7 46%, #f4d6bd 100%)",
          }}
        >
          <div className="absolute inset-[9px] flex flex-col overflow-hidden rounded-[34px] bg-[linear-gradient(180deg,#fff8ef_0%,#fff1e2_60%,#ffead6_100%)]">
            {/* status row */}
            <div className="flex items-center justify-between px-5 pt-4">
              <span className="font-mono text-[8px] uppercase tracking-[0.24em] text-[#8a6f5e]">
                Fireblaze Learn
              </span>
              <Bell className="h-3.5 w-3.5 text-[#a08a7b]" strokeWidth={2} />
            </div>

            {/* screen body */}
            <div className="no-bar flex-1 overflow-y-auto px-3.5 py-4">
              <Screen />
            </div>

            {/* floating frosted-cream bottom navigation */}
            <div className="px-3 pb-4 pt-2">
              <div className="relative flex items-center rounded-2xl border border-white/70 bg-white/55 p-1 backdrop-blur-xl">
                {/* moving active indicator */}
                <span
                  className="absolute bottom-1 left-1 top-1 rounded-xl bg-[linear-gradient(160deg,rgba(255,133,43,0.95),rgba(215,59,23,0.95))] shadow-[0_8px_20px_-8px_rgba(215,59,23,0.9)] transition-transform duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                  style={{
                    width: `calc((100% - 0.5rem) / ${TABS.length})`,
                    transform: `translateX(${activeIndex * 100}%)`,
                  }}
                  aria-hidden
                />
                {TABS.map((t) => {
                  const Icon = t.icon;
                  const on = t.id === active;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActive(t.id)}
                      className="relative z-10 flex flex-1 flex-col items-center gap-1 py-1.5"
                      aria-label={t.label}
                      aria-pressed={on}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 transition-colors",
                          on ? "text-white" : "text-[#8a6f5e]",
                        )}
                        strokeWidth={2}
                      />
                      <span
                        className={cn(
                          "font-mono text-[7.5px] uppercase tracking-[0.12em] transition-colors",
                          on ? "text-white" : "text-[#a08a7b]",
                        )}
                      >
                        {t.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------- tab ledger */}
      <div className="divide-y divide-[var(--env-line)] border-y border-[var(--env-line)]">
        {TABS.map((t, i) => {
          const on = t.id === active;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(t.id)}
              className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-5 py-5 text-left"
              aria-pressed={on}
            >
              <span
                className={cn(
                  "tnum font-mono text-[10px] tracking-[0.2em]",
                  on ? "text-[var(--env-accent)]" : "text-[var(--env-text-soft)]",
                )}
              >
                {`0${i + 1}`}
              </span>
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-4 w-4 transition-colors",
                    on ? "text-[var(--env-accent)]" : "text-[var(--env-text-soft)]",
                  )}
                  strokeWidth={2}
                />
                <span
                  className={cn(
                    "editorial text-[17px] transition-colors",
                    on ? "text-[var(--env-text)]" : "text-[var(--env-text-soft)]",
                  )}
                >
                  {t.label}
                </span>
              </span>
              <ChevronRight
                className={cn(
                  "h-4 w-4 transition-transform",
                  on
                    ? "translate-x-0 text-[var(--env-accent)]"
                    : "-translate-x-1 text-[var(--env-text-soft)] opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                )}
                strokeWidth={2}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
