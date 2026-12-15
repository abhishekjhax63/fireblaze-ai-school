import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { GlassCard } from "@/components/ui/GlassCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import {
  SELF_PACED_COURSES,
  SELF_PACED_INCLUDES,
  SELF_PACED_ORDER,
  SELF_PACED_PRICE,
} from "@/lib/self-paced";

export const metadata: Metadata = {
  title: "Self-Paced Courses",
  description:
    "Short self-paced Fireblaze courses from ₹1,999: Excel for data analytics, Python, prompt engineering, RAG and agentic AI. No live classes, certificate of completion.",
};

export default function SelfPacedPage() {
  return (
    <main>
      <PageHero
        eyebrow="Self-paced courses"
        title={
          <>
            One skill, <span className="fire-text">at your own pace.</span>
          </>
        }
        lede="Focused online courses for when you need to learn one specific thing on your own schedule. No live classes and no placement assistance — just the material and a graded project."
      >
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3">
          <span className="display text-[clamp(2rem,4.4vw,2.8rem)] text-[var(--env-text)]">
            {SELF_PACED_PRICE.offer}
          </span>
          <span className="tnum text-[15px] text-[var(--env-text-soft)] line-through">
            {SELF_PACED_PRICE.list}
          </span>
          <span className="label">{SELF_PACED_PRICE.note}</span>
        </div>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {SELF_PACED_COURSES.map((c) => (
            <GlassCard key={c.slug} depth className="flex h-full flex-col p-6">
              <div className="flex items-center justify-between gap-4">
                <span className="label">{c.category}</span>
                <span className="tnum font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--env-text-soft)]">
                  {c.lessons} lessons
                </span>
              </div>
              <h2 className="editorial mt-5 text-[17px] text-[var(--env-text)]">
                {c.name}
              </h2>
              <p className="pretty mt-3 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                {c.blurb}
              </p>
              <p className="mt-4 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                <span className="label !text-[9.5px] mr-2">Project</span>
                {c.project}
              </p>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {c.covers.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[var(--env-line)] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--env-text-soft)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <p className="label mt-5 border-t border-[var(--env-line)] pt-4">
                {c.level}
              </p>
            </GlassCard>
          ))}
        </div>
      </SectionShell>

      <SectionShell index={3} phase={0} className="pt-0">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <h2 className="editorial text-[24px] text-[var(--env-text)]">
              What every course includes
            </h2>
            <ul className="mt-6 space-y-3.5">
              {SELF_PACED_INCLUDES.map((it) => (
                <li
                  key={it}
                  className="text-[13.5px] leading-relaxed text-[var(--env-text-soft)]"
                >
                  {it}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="editorial text-[24px] text-[var(--env-text)]">
              Where to start
            </h2>
            <ol className="mt-6 divide-y divide-[var(--env-line)] border-t border-[var(--env-line)]">
              {SELF_PACED_ORDER.map((o) => (
                <li key={o.n} className="flex gap-5 py-5">
                  <span className="label tnum">{`0${o.n}`}</span>
                  <div>
                    <p className="text-[14px] font-medium text-[var(--env-text)]">
                      {o.title}
                    </p>
                    <p className="pretty mt-2 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                      {o.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </SectionShell>

      <SectionShell index={4} phase={0} className="pt-0">
        <div className="flex flex-wrap items-center gap-4">
          <MagneticButton href="/contact" variant="fire">
            Enquire about self-paced courses
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
          <p className="text-[12.5px] text-[var(--env-text-soft)]">
            Career programs with placement assistance are a separate route —{" "}
            <a
              href="/programs"
              className="text-[var(--env-text)] underline decoration-[var(--env-line)] underline-offset-4"
            >
              see all programs
            </a>
            .
          </p>
        </div>
      </SectionShell>
    </main>
  );
}
