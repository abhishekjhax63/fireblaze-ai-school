import type { Metadata } from "next";
import { ArrowRight, MapPin, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { PageHero } from "@/components/sections/PageHero";
import { SectionShell } from "@/components/sections/SectionShell";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { BRAND } from "@/lib/brand";
import { CENTERS, CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Fireblaze AI School: three Nagpur centres at Mate Square, Nandanvan and Sadar, free counselling, and phone, email and WhatsApp for admissions and placements.",
};

const CHANNELS = [
  { k: "Admissions", v: CONTACT.general, href: `mailto:${CONTACT.general}` },
  {
    k: "Placement team",
    v: CONTACT.placementTeam,
    href: `mailto:${CONTACT.placementTeam}`,
  },
  { k: "Community", v: CONTACT.community, href: `mailto:${CONTACT.community}` },
];

export default function ContactPage() {
  return (
    <main>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Talk to a counsellor, <span className="fire-text">not a chatbot.</span>
          </>
        }
        lede="Free counselling at any of our three Nagpur centres or live online. Tell us your background and target role, and we will tell you honestly whether a program fits."
      >
        <div className="flex flex-wrap gap-3">
          <MagneticButton
            href={`tel:${CONTACT.primaryPhone.replace(/\s/g, "")}`}
            external
            variant="fire"
            size="lg"
          >
            <Phone className="h-4 w-4" strokeWidth={1.75} />
            {CONTACT.primaryPhone}
          </MagneticButton>
          <MagneticButton
            href={`https://wa.me/${CONTACT.primaryPhone.replace(/\D/g, "")}`}
            external
            variant="outline"
            size="lg"
          >
            WhatsApp us
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </MagneticButton>
        </div>
      </PageHero>

      <SectionShell index={2} phase={0} className="pt-0">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <EnquiryForm />

          <div className="min-w-0 space-y-8">
            <div className="rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_60%,transparent)] p-7 backdrop-blur-md">
              <p className="label">Email</p>
              <ul className="mt-5 divide-y divide-[var(--env-line)]">
                {CHANNELS.map((c) => (
                  <li key={c.k} className="flex items-center justify-between gap-4 py-3.5">
                    <span className="text-[13px] text-[var(--env-text-soft)]">
                      {c.k}
                    </span>
                    <a
                      href={c.href}
                      className="min-w-0 break-all text-right text-[13px] text-[var(--env-text)] underline decoration-[var(--env-line)] underline-offset-4 transition-colors hover:decoration-molten"
                    >
                      {c.v}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[color-mix(in_oklab,var(--env-surface)_60%,transparent)] p-7 backdrop-blur-md">
              <p className="label">Hours</p>
              <p className="mt-4 text-[13.5px] leading-relaxed text-[var(--env-text)]">
                Mate Square · {CENTERS[0].hours}
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--env-text)]">
                Nandanvan &amp; Sadar · {CENTERS[1].hours}
              </p>
            </div>
          </div>
        </div>
      </SectionShell>

      <SectionShell id="centres" index={3} phase={0} className="pt-0">
        <h2 className="editorial text-[24px] text-[var(--env-text)]">
          Our centres
        </h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--env-line)] bg-[var(--env-line)] lg:grid-cols-3">
          {CENTERS.map((c) => (
            <div
              key={c.name}
              className="flex flex-col bg-[color-mix(in_oklab,var(--env-surface)_68%,transparent)] p-7 backdrop-blur-md"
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

              <div className="mt-5 space-y-2">
                <a
                  href={`tel:${c.phone.replace(/\s/g, "")}`}
                  className="tnum block text-[13.5px] text-[var(--env-text)] underline decoration-[var(--env-line)] underline-offset-4"
                >
                  {c.phone}
                </a>
                <a
                  href={`mailto:${c.email}`}
                  className="block text-[13.5px] text-[var(--env-text-soft)] underline decoration-[var(--env-line)] underline-offset-4"
                >
                  {c.email}
                </a>
                <p className="label">{c.hours}</p>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  c.mapsQuery,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 text-[12.5px] text-[var(--env-text)] transition-colors hover:text-molten"
              >
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                Get directions
              </a>
            </div>
          ))}
        </div>

        <p className="label mt-8">
          {BRAND.name} · {BRAND.city}, {BRAND.state} · {BRAND.country}
        </p>
      </SectionShell>
    </main>
  );
}
