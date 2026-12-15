import { SmartImage } from "@/components/ui/SmartImage";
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
 * A layered portrait composition: the founder's photograph sits inside a
 * floating glass frame over a warm sunset wash, with a second frame held at a
 * different depth behind it. Beside it, a translucent biography panel with an
 * elegant typography mask reveal for the name.
 *
 * The face is never modified, retouched or re-generated — the photograph is
 * shown exactly as supplied through <SmartImage />. Until the real file is
 * dropped in, the honest placeholder names the exact asset required.
 */
export function FounderReveal() {
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
      {/* ------------------------------------------------- portrait composition */}
      <div
        className="relative"
        style={{ perspective: "1600px", transformStyle: "preserve-3d" }}
      >
        {/* warm sunset wash behind the frames */}
        <div
          className="pointer-events-none absolute -inset-8 -z-10 rounded-[var(--radius-xl)] opacity-80 blur-2xl"
          style={{
            background:
              "radial-gradient(58% 52% at 32% 22%, rgba(255,150,84,0.5), transparent 68%), radial-gradient(48% 46% at 78% 88%, rgba(217,46,25,0.34), transparent 70%)",
          }}
          aria-hidden
        />

        {/* foreground frame — the founder */}
        <figure className="glass-deep relative overflow-hidden rounded-[var(--radius-xl)] p-2.5">
          <SmartImage
            assetKey="founderPortrait"
            className="rounded-[calc(var(--radius-xl)-8px)]"
            sizes="(min-width: 1024px) 46vw, 92vw"
            priority
          />
          <figcaption className="flex items-center justify-between px-2 pb-1 pt-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--env-text-soft)]">
              {BRAND.founder}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--env-text-soft)]">
              Est. {BRAND.foundedYear}
            </span>
          </figcaption>
        </figure>

        {/* background frame — held at a deeper plane, offset */}
        <figure className="glass absolute -bottom-10 -right-4 hidden w-[46%] overflow-hidden rounded-[var(--radius-lg)] p-2 shadow-[0_40px_90px_-40px_rgba(6,10,22,0.8)] sm:block lg:-right-10">
          <SmartImage
            assetKey="founderAction"
            className="rounded-[calc(var(--radius-lg)-6px)]"
            sizes="220px"
          />
        </figure>
      </div>

      {/* ----------------------------------------------------- biography panel */}
      <div className="glass-deep rounded-[var(--radius-xl)] p-8 sm:p-10">
        <div className="flex flex-wrap items-center gap-3" data-reveal>
          <SectionIndex index={1} total={6} />
          <span className="h-3 w-px bg-[var(--env-line)]" />
          <SectionLabel dot={false}>Founder</SectionLabel>
        </div>

        <h2
          className="display mt-5 text-[clamp(2rem,4.6vw,3.1rem)] leading-[1.05] text-[var(--env-text)]"
          data-reveal="mask"
        >
          {BRAND.founder}
        </h2>
        <p className="label mt-3">Founder &amp; Lead Instructor · Fireblaze AI School</p>

        <div className="prose-fire mt-7 max-w-[62ch]">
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
  );
}
