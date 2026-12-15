import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { BRAND } from "@/lib/brand";
import { COLLEGE_PARTNERS, ECOSYSTEM } from "@/lib/content";
import { CENTERS, CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Fireblaze AI School was founded in Nagpur on 31 October 2017 by Aniruddha Abhay Kalbande. Three centres, eight career programs and a mission to upskill a million professionals by 2030.",
};

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow={`Est. ${BRAND.foundedYear} · ${BRAND.city}`}
        title={
          <>
            An AI school built in Nagpur,{" "}
            <span className="fire-text">for the decade ahead.</span>
          </>
        }
        lede={BRAND.mission}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="label !text-[9.5px] rounded-full border border-[var(--env-line)] px-3 py-1.5">
            {BRAND.tagline}
          </span>
          <span className="label !text-[9.5px] rounded-full border border-[var(--env-line)] px-3 py-1.5">
            NASSCOM partner · PGP
          </span>
        </div>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <figure>
            <SmartImage
              assetKey="founderPortrait"
              className="rounded-[var(--radius-lg)] border border-[var(--env-line)]"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
            <figcaption className="mt-5">
              <p className="text-[15px] font-medium text-[var(--env-text)]">
                {BRAND.founder}
              </p>
              <p className="label mt-1.5">Founder · Fireblaze AI School</p>
            </figcaption>
          </figure>

          <div className="prose-fire max-w-[70ch]">
            <p>
              Fireblaze AI School was founded on {BRAND.founded} in {BRAND.city},{" "}
              {BRAND.state}, to make high-demand technical skills reachable for learners
              who are not in the metros.
            </p>
            <p>
              The school runs eight career programs across data science, AI, full stack
              development and marketing from three Nagpur centres, and live online
              across Maharashtra. The flagship Post Graduate Program in Data Science
              &amp; Analytics with GenAI is delivered under a NASSCOM partnership.
            </p>
            <p>
              <strong>Mission.</strong> {BRAND.mission}
            </p>
            <p>
              <strong>Vision.</strong> {BRAND.vision}
            </p>
            <p>
              The teaching model is deliberately unglamorous: small classroom batches,
              concept-first sessions, and a build at the end of every module. Placement
              assistance covers resume work, mock interviews, group discussions and
              connections to hiring partners, and it is stated plainly that no
              placement guarantee is offered.
            </p>
          </div>
        </div>
      </SectionShell>

      <SectionShell index={3} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          Who we serve
        </h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] sm:grid-cols-2 lg:grid-cols-4">
          {ECOSYSTEM.map((e) => (
            <div
              key={e.key}
              className="bg-[color-mix(in_oklab,var(--env-surface)_68%,transparent)] p-6 backdrop-blur-md"
            >
              <p className="text-[15px] font-medium text-[var(--env-text)]">
                {e.title}
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                {e.stat}
              </p>
            </div>
          ))}
        </div>
      </SectionShell>

      <SectionShell id="partners" index={4} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          College partnerships
        </h2>
        <p className="pretty mt-4 max-w-[70ch] text-[14px] leading-relaxed text-[var(--env-text-soft)]">
          Fireblaze runs MOU-based vocational training for colleges: cohort batches,
          faculty development programs, capstone projects with demo days, and NASSCOM
          co-branded certificates at fixed batch pricing.
        </p>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] sm:grid-cols-2 lg:grid-cols-3">
          {COLLEGE_PARTNERS.map((c) => (
            <li
              key={c}
              className="bg-[color-mix(in_oklab,var(--env-surface)_66%,transparent)] px-6 py-5 text-[14px] text-[var(--env-text)] backdrop-blur-md"
            >
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <MagneticButton href="/contact" variant="fire">
            Discuss a college partnership
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
          <MagneticButton href={`mailto:${CONTACT.general}`} external variant="outline">
            {CONTACT.general}
          </MagneticButton>
        </div>
      </SectionShell>

      <SectionShell id="careers" index={5} phase={0} className="pt-0">
        <div className="rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_60%,transparent)] p-8 backdrop-blur-md">
          <p className="label">Careers</p>
          <h2 className="editorial mt-4 text-[22px] text-[var(--env-text)]">
            We hire practitioners, not just trainers.
          </h2>
          <p className="pretty mt-4 max-w-[64ch] text-[13.5px] leading-relaxed text-[var(--env-text-soft)]">
            If you work in data, AI, engineering or marketing and want to teach what you
            actually do, write to us. Send a short note and a link to your work to{" "}
            <a
              href={`mailto:${CONTACT.general}`}
              className="text-[var(--env-text)] underline decoration-[var(--env-line)] underline-offset-4"
            >
              {CONTACT.general}
            </a>
            .
          </p>
        </div>
      </SectionShell>

      <SectionShell index={6} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">Our centres</h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-3">
          {CENTERS.map((c) => (
            <div
              key={c.name}
              className="bg-[color-mix(in_oklab,var(--env-surface)_68%,transparent)] p-7 backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-[15px] font-medium text-[var(--env-text)]">
                  {c.name}
                </p>
                <span className="label !text-[9.5px]">{c.role}</span>
              </div>
              <p className="mt-4 text-[12.5px] leading-relaxed text-[var(--env-text-soft)]">
                {c.address}
              </p>
            </div>
          ))}
        </div>
      </SectionShell>
    </main>
  );
}
