import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { BRAND } from "@/lib/brand";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms of use for the Fireblaze AI School website, including program information, fees and the placement assistance policy.",
};

export default function TermsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Legal · Terms"
        title="Terms & Conditions"
        lede="The terms that apply to using this website and to the information it publishes about programs."
      />

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_58%,transparent)] p-6 backdrop-blur-md">
          <p className="label">Status</p>
          <p className="mt-3 max-w-[70ch] text-[13px] leading-relaxed text-[var(--env-text-soft)]">
            These terms are under review by {BRAND.name} and will be replaced by the signed
            version. They describe the policies that are already in force.
          </p>
        </div>

        <div className="prose-fire mt-10 max-w-[74ch]">
          <h2 className="editorial mb-4 text-[20px] text-[var(--env-text)]">
            Use of this website
          </h2>
          <p>
            The content on this website is provided for information. You agree not to misuse
            the site, attempt to disrupt it, or reproduce its content as your own.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Program information and fees
          </h2>
          <p>
            Program durations, tool sets and fees are published in good faith and may change.
            Fees shown are inclusive of 18% GST unless stated otherwise, and EMI options may
            be available. The module-level syllabus and the current fee for your batch are
            confirmed during counselling.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Placement assistance, not a guarantee
          </h2>
          <p>
            {BRAND.name} provides structured placement assistance — resume building, mock
            interviews, group discussions, communication training and connections to hiring
            partners — for eligible learners.{" "}
            <strong>No placement or salary is guaranteed.</strong> Published outcome figures
            are shared only after verification.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Intellectual property
          </h2>
          <p>
            The Fireblaze name, logo mark and course material belong to {BRAND.name}. Nothing
            here grants you a licence to use them.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Third-party links
          </h2>
          <p>
            Links to third-party sites, including Google Play, are provided for convenience
            and are governed by those parties&apos; own terms.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Governing law
          </h2>
          <p>
            These terms are governed by the laws of India, with jurisdiction in the courts of{" "}
            {BRAND.city}, {BRAND.state}.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Contact
          </h2>
          <p>
            Questions about these terms: {CONTACT.general} or {CONTACT.primaryPhone}.
          </p>
        </div>
      </SectionShell>
    </main>
  );
}
