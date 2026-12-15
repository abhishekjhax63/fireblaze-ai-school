import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { ProgramCard } from "@/components/programs/ProgramCard";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SmartImage } from "@/components/ui/SmartImage";
import type { AssetKey } from "@/lib/assets";
import { PROGRAMS, SYLLABUS_NOTE, getProgram } from "@/lib/programs";
import { CONTACT } from "@/lib/site";

/**
 * Printed posters only exist for the programs that actually have one. Slugs
 * absent from this map simply render without a poster rather than showing an
 * empty frame.
 */
const PROGRAM_POSTERS: Record<string, AssetKey> = {
  "ai-data-science": "programDataScience",
};

export function generateStaticParams() {
  return PROGRAMS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = getProgram(slug);
  if (!program) return { title: "Program not found" };
  return {
    title: program.shortName,
    description: program.summary,
  };
}

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = getProgram(slug);
  if (!program) notFound();

  const related = PROGRAMS.filter(
    (p) => p.slug !== program.slug && p.category === program.category,
  )
    .concat(PROGRAMS.filter((p) => p.category !== program.category))
    .slice(0, 3);

  const facts = [
    { k: "Duration", v: program.duration },
    { k: "Mode", v: program.mode },
    { k: "Program fee", v: program.fee },
    ...(program.feeList ? [{ k: "List price", v: program.feeList }] : []),
    ...(program.salaryBand ? [{ k: "Outcome band", v: program.salaryBand }] : []),
  ];

  const posterKey = PROGRAM_POSTERS[program.slug];

  return (
    <main>
      <PageHero
        eyebrow={program.category}
        title={program.name}
        lede={program.summary}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="label !text-[9.5px] rounded-full border border-[var(--env-line)] px-3 py-1.5">
            {program.badge}
          </span>
          {program.isNew && (
            <span className="label !text-[9.5px] rounded-full border border-molten px-3 py-1.5 text-[var(--env-text)]">
              New
            </span>
          )}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <MagneticButton href="/contact" variant="fire" size="lg">
            Book a free demo class
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
          <MagneticButton
            href={`tel:${CONTACT.primaryPhone.replace(/\s/g, "")}`}
            external
            variant="outline"
            size="lg"
          >
            Call {CONTACT.primaryPhone}
          </MagneticButton>
        </div>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          <div className="space-y-12">
            <div>
              <h2 className="editorial text-[22px] text-[var(--env-text)]">
                What you cover
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {program.stack.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[var(--env-line)] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--env-text-soft)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <p className="mt-5 max-w-[70ch] text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                {SYLLABUS_NOTE}
              </p>
            </div>

            <div>
              <h2 className="editorial text-[22px] text-[var(--env-text)]">
                Who it is for
              </h2>
              <p className="prose-fire mt-5 max-w-[70ch]">{program.eligibility}</p>
            </div>

            <div>
              <h2 className="editorial text-[22px] text-[var(--env-text)]">
                Roles this leads to
              </h2>
              <ul className="mt-5 space-y-3">
                {program.leadsTo.map((r) => (
                  <li
                    key={r}
                    className="flex items-center gap-3 text-[14px] text-[var(--env-text)]"
                  >
                    <Check className="h-4 w-4 shrink-0 text-molten" strokeWidth={2} />
                    {r}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[var(--radius-lg)] border-l-2 border-molten bg-[color-mix(in_oklab,var(--env-surface)_55%,transparent)] p-6 backdrop-blur-md">
              <p className="label">Honest note</p>
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--env-text-soft)]">
                Placement assistance is provided for eligible learners and is never a
                guarantee. Fees are inclusive of 18% GST with EMI options available, and
                the module-level syllabus is shared during counselling.
              </p>
            </div>
          </div>

          {/* Facts rail */}
          <aside className="space-y-6 lg:sticky lg:top-28">
            {posterKey && (
              <div className="glass tilt overflow-hidden rounded-[var(--radius-lg)] p-2.5">
                <SmartImage
                  assetKey={posterKey}
                  className="rounded-[calc(var(--radius-lg)-10px)]"
                  sizes="(min-width: 1024px) 420px, 100vw"
                />
              </div>
            )}

            <div className="glass rounded-[var(--radius-lg)] p-7">
              <p className="label">At a glance</p>
              <dl className="mt-6 divide-y divide-[var(--env-line)]">
                {facts.map((f) => (
                  <div
                    key={f.k}
                    className="flex items-start justify-between gap-6 py-3.5"
                  >
                    <dt className="label !text-[10px]">{f.k}</dt>
                    <dd className="max-w-[60%] text-right text-[13.5px] leading-snug text-[var(--env-text)]">
                      {f.v}
                    </dd>
                  </div>
                ))}
              </dl>
              <MagneticButton href="/contact" variant="primary" className="mt-7 w-full">
                Enquire about this program
              </MagneticButton>
            </div>
          </aside>
        </div>
      </SectionShell>

      <SectionShell index={3} phase={0} className="pt-0">
        <div className="flex items-end justify-between gap-6">
          <h2 className="editorial text-[24px] text-[var(--env-text)]">
            Other programs
          </h2>
          <Link
            href="/programs"
            className="text-[13px] text-[var(--env-text-soft)] underline decoration-[var(--env-line)] underline-offset-4 transition-colors hover:text-[var(--env-text)]"
          >
            View all
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {related.map((p) => (
            <div key={p.slug} className="h-full">
              <ProgramCard program={p} />
            </div>
          ))}
        </div>
      </SectionShell>
    </main>
  );
}
