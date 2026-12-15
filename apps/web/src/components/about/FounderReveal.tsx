import { SectionIndex, SectionLabel } from "@/components/ui/SectionLabel";
import { BRAND } from "@/lib/brand";

const FACTS = [
  { k: "Founded", v: `${BRAND.foundedYear}` },
  { k: "City", v: BRAND.city },
  { k: "Mandate", v: "1M+ professionals by 2030" },
];

/**
 * Founder — a cinematic editorial reveal, not an employee card.
 *
 * A confident two-column editorial layout: the name reveals in an elegant
 * typography mask beside the founding story and the school's headline facts.
 * No portrait is shown until a real, consented photograph is supplied, so the
 * layout is complete on its own rather than reserving a blank half for a face.
 */
export function FounderReveal() {
  return (
    <div className="glass-deep relative overflow-hidden rounded-[var(--radius-xl)] p-8 sm:p-10 lg:p-14">
      {/* warm sunset wash */}
      <div
        className="pointer-events-none absolute -inset-16 -z-10 opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(46% 52% at 12% 18%, rgba(255,150,84,0.42), transparent 68%), radial-gradient(44% 46% at 92% 92%, rgba(217,46,25,0.28), transparent 70%)",
        }}
        aria-hidden
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:items-start lg:gap-16">
        {/* ------------------------------------------------------ name column */}
        <div>
          <div className="flex flex-wrap items-center gap-3" data-reveal>
            <SectionIndex index={1} total={6} />
            <span className="h-3 w-px bg-[var(--env-line)]" />
            <SectionLabel dot={false}>Founder</SectionLabel>
          </div>

          <h2
            className="display mt-5 text-[clamp(2rem,4.6vw,3.1rem)] leading-[1.05] text-[var(--env-text)]"
            data-reveal="mask"
          >
            <span className="mask-inner">{BRAND.founder}</span>
          </h2>
          <p className="label mt-3">
            Founder &amp; Lead Instructor · Fireblaze AI School
          </p>
        </div>

        {/* ----------------------------------------------------- story column */}
        <div className="lg:pt-1">
          <div className="prose-fire max-w-[62ch]">
            <p>
              Fireblaze AI School was founded on {BRAND.founded} in {BRAND.city},{" "}
              {BRAND.state}, to make high-demand technical skills reachable for
              learners who are not in the metros.
            </p>
            <p>
              The school runs eight career programs across data science, AI, full
              stack development and marketing from three Nagpur centres, and live
              online across Maharashtra — teaching in small classroom batches with
              a build at the end of every module.
            </p>
          </div>

          <dl className="mt-9 grid grid-cols-3 gap-px overflow-hidden rounded-[var(--radius-md)] border border-[var(--env-line)] bg-[var(--env-line)]">
            {FACTS.map((f) => (
              <div
                key={f.k}
                className="bg-[color-mix(in_oklab,var(--env-surface)_72%,transparent)] px-4 py-5"
              >
                <dt className="label !text-[9.5px]">{f.k}</dt>
                <dd className="tnum mt-2 text-[15px] text-[var(--env-text)]">
                  {f.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
