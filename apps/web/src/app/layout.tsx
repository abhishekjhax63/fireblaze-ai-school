import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import Environment from "@/components/engine/Environment";
import Cursor from "@/components/engine/Cursor";
import OrangeMagic from "@/components/engine/OrangeMagic";
import ScrollEngine from "@/components/engine/ScrollEngine";
import SmoothScroll from "@/components/engine/SmoothScroll";
import SiteGlobe from "@/components/globe/SiteGlobe";
import IntroLoader from "@/components/loader/IntroLoader";
import MenuOverlay from "@/components/nav/MenuOverlay";
import SectionIndicator from "@/components/nav/SectionIndicator";
import SiteFooter from "@/components/nav/SiteFooter";
import SiteHeader from "@/components/nav/SiteHeader";
import UtilityDock from "@/components/nav/UtilityDock";
import { BRAND, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Fireblaze AI School — Ignite · Inspire · Innovate",
    template: "%s — Fireblaze AI School",
  },
  description:
    "Fireblaze AI School is a Nagpur-based technical education institute founded in 2017. Eight career programs in data science, AI and full stack development, three learning centres, and the free Fireblaze Learn app — India's Skill Proof Network.",
  applicationName: BRAND.application,
  keywords: [
    "Fireblaze AI School",
    "data science course Nagpur",
    "AI course Nagpur",
    "full stack development course",
    "generative AI training",
    "Fireblaze Learn app",
    "Power BI course Nagpur",
    "machine learning course",
  ],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: BRAND.name,
    title: "Fireblaze AI School — Ignite · Inspire · Innovate",
    description:
      "Eight career programs in data, AI and development. Nagpur classrooms and live online, since 2017.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fireblaze AI School",
    description:
      "Eight career programs in data, AI and development. Nagpur classrooms and live online, since 2017.",
  },
  icons: {
    icon: [{ url: "/brand/fireblaze-mark.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#050810" },
  ],
};

/**
 * Runs before first paint. It adds `fb-intro` to <html> only when the loading
 * sequence will actually play, so the document can be frozen for the duration
 * without ever gating a visitor who has already seen it (or who has reduced
 * motion enabled). The class is removed again by <IntroLoader />.
 */
const INTRO_BOOTSTRAP = `(function(){try{var d=document.documentElement;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(sessionStorage.getItem("fb.intro.v1"))return;d.classList.add("fb-intro");}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOTSTRAP }} />
      </head>
      <body>
        {/* Engine + environment: scroll signals, reveals, cinematic backdrop */}
        <ScrollEngine />
        <Environment />

        {/* FIREBLAZE ORANGE MAGIC — the cursor-reactive energy field behind the Earth */}
        <OrangeMagic />

        <SmoothScroll />

        {/* The signature element, mounted once for the whole site */}
        <SiteGlobe />

        {/* Loading experience */}
        <IntroLoader />

        <a href="#site-content" className="skip-link label">
          Skip to content
        </a>

        {/* Chrome */}
        <SiteHeader />
        <MenuOverlay />
        <SectionIndicator />
        <UtilityDock />

        {/* Premium cursor (desktop only; skipped on touch + reduced motion) */}
        <Cursor />

        <div id="site-content">
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
