import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { TrustStats } from "@/components/sections/TrustStats";
import { Ecosystem } from "@/components/sections/Ecosystem";
import { ProgramsSection } from "@/components/sections/ProgramsSection";
import { BentoGrid } from "@/components/sections/BentoGrid";
import { Journey } from "@/components/sections/Journey";
import { LearnApp } from "@/components/sections/LearnApp";
import { PlacementsSection } from "@/components/sections/PlacementsSection";
import { CampusX } from "@/components/sections/CampusX";
import { EventsSection } from "@/components/sections/EventsSection";
import { Partners } from "@/components/sections/Partners";
import { SelfPaced } from "@/components/sections/SelfPaced";
import { Stories } from "@/components/sections/Stories";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata: Metadata = {
  title: "Fireblaze AI School — Ignite · Inspire · Innovate",
  description:
    "Nagpur's AI and data school since 2017. Eight career programs, three learning centres, placement assistance without promises, and the free Fireblaze Learn app.",
};

/**
 * Homepage.
 *
 * Fifteen sections, each pinned to one camera scene in
 * `components/globe/camera-path.ts`. Section order here is the scroll
 * choreography: the index on every <SectionShell> must match its DOM position,
 * because the "01 / 15" indicator and the environment phase both read from it.
 */
export default function HomePage() {
  return (
    <main>
      <Hero />
      <TrustStats />
      <Ecosystem />
      <ProgramsSection />
      <BentoGrid />
      <Journey />
      <LearnApp />
      <PlacementsSection />
      <CampusX />
      <EventsSection />
      <Partners />
      <SelfPaced />
      <Stories />
      <FaqSection />
      <FinalCta />
    </main>
  );
}
