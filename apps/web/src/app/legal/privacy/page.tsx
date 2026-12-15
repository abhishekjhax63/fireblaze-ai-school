import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { BRAND } from "@/lib/brand";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Fireblaze AI School handles personal information submitted through this website and the Fireblaze Learn app.",
};

export default function PrivacyPage() {
  return (
    <main>
      <PageHero
        eyebrow="Legal · Privacy"
        title="Privacy Policy"
        lede="A plain description of what this website and the Fireblaze Learn app do with personal information."
      />

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_58%,transparent)] p-6 backdrop-blur-md">
          <p className="label">Status</p>
          <p className="mt-3 max-w-[70ch] text-[13px] leading-relaxed text-[var(--env-text-soft)]">
            This policy is under review by {BRAND.name} and will be replaced by the
            signed version. It currently describes only practices that are known to be
            accurate; nothing is claimed that is not implemented.
          </p>
        </div>

        <div className="prose-fire mt-10 max-w-[74ch]">
          <h2 className="editorial mb-4 text-[20px] text-[var(--env-text)]">
            What this website collects
          </h2>
          <p>
            This website does not run advertising or behavioural-analytics trackers of its
            own, and it does not sell personal information. Standard server logs may be
            recorded by the hosting provider for security and reliability.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Information you send us
          </h2>
          <p>
            When you call, email or message us — or use the enquiry form, which hands a
            pre-filled message to your own mail client — we receive the details you choose
            to provide, such as your name, phone number, email address and what you want to
            learn. We use that information only to respond to your enquiry and to advise you
            about programs.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            The Fireblaze Learn app
          </h2>
          <p>
            {BRAND.application} is distributed on Google Play. Information handled inside
            the app is governed by the policy published on its Play Store listing and by
            Google Play&apos;s own terms. Downloading and using the app is subject to those
            terms.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Your choices
          </h2>
          <p>
            You can ask us what personal information we hold about you, ask for a
            correction, or ask us to delete it. Write to{" "}
            <a
              href={`mailto:${CONTACT.general}`}
              className="text-[var(--env-text)] underline decoration-[var(--env-line)] underline-offset-4"
            >
              {CONTACT.general}
            </a>{" "}
            and we will act on the request.
          </p>

          <h2 className="editorial mb-4 mt-10 text-[20px] text-[var(--env-text)]">
            Contact
          </h2>
          <p>
            {BRAND.name}, {BRAND.city}, {BRAND.state}, {BRAND.country}. Email{" "}
            {CONTACT.general} or call {CONTACT.primaryPhone}.
          </p>
        </div>
      </SectionShell>
    </main>
  );
}
