import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import Environment from "@/components/engine/Environment";
import ScrollEngine from "@/components/engine/ScrollEngine";
import SmoothScroll from "@/components/engine/SmoothScroll";
import SolarTouch from "@/components/engine/SolarTouch";
import SiteGlobe from "@/components/globe/SiteGlobe";
import IntroLoader from "@/components/loader/IntroLoader";
import MenuOverlay from "@/components/nav/MenuOverlay";
import SectionIndicator from "@/components/nav/SectionIndicator";
import SiteFooter from "@/components/nav/SiteFooter";
import SiteHeader from "@/components/nav/SiteHeader";
import UtilityDock from "@/components/nav/UtilityDock";
import { BRAND, SITE_URL } from "@/lib/site";

/**
 * Editorial display face for the headlines. `next/font` downloads and
 * self-hosts the WOFF2 at build time, so the browser never talks to Google and
 * there is no layout shift — `display: swap` is handled automatically.
 */
const displayFont = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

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
 *
 * The 3s failsafe is a plain, framework-free backstop: if the app bundle never
 * hydrates after this script has frozen the document, the class is still
 * dropped, so the loader can never leave the site stuck behind it.
 */
const INTRO_BOOTSTRAP = `(function(){try{var d=document.documentElement;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(sessionStorage.getItem("fb.intro.v1"))return;d.classList.add("fb-intro");setTimeout(function(){d.classList.remove("fb-intro");},3000);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${displayFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOTSTRAP }} />
      </head>
      <body>
        {/* Engine + environment: scroll signals, reveals, cinematic backdrop */}
        <ScrollEngine />
        <Environment />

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

        {/* Solar Touch — one pointer response for every optical surface. It
            writes the specular origin the glass, photo frames and buttons read,
            and aims the Earth's own highlight. No canvas, no cursor graphic. */}
        <SolarTouch />

        <div id="site-content">
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
