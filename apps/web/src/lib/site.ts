import { BRAND } from "./brand";

export type NavLink = { label: string; href: string };

/** Primary navigation — matches the reference's minimal floating nav. */
export const NAV: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Programs", href: "/programs" },
  { label: "Fireblaze Learn", href: "/fireblaze-learn" },
  { label: "Placements", href: "/placements" },
  { label: "Events", href: "/events" },
  { label: "Community", href: "/community" },
  { label: "CampusX", href: "/campusx" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export type Center = {
  name: string;
  role: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  mapsQuery: string;
};

export const CENTERS: Center[] = [
  {
    name: "Mate Square",
    role: "Head Office",
    address:
      "3rd Floor, Friends Colony 11, Pratap Nagar Main Rd, above Morghade Hardware, Mate Square, Kotwal Nagar, Pratap Nagar, Nagpur, Maharashtra 440022",
    phone: "+91 94032 26952",
    email: "fn1@fireblazeaischool.in",
    hours: "Mon–Sun · 10:00 AM – 8:00 PM",
    mapsQuery: "Fireblaze AI School Mate Square Nagpur",
  },
  {
    name: "Nandanvan",
    role: "Centre",
    address:
      "3rd Floor, Jainam Villa, Plot No. S7, opp. KDK College Road, Darshan Colony, Nandanvan, Nagpur, Maharashtra 440009",
    phone: "+91 85301 07029",
    email: "fn2@fireblazeaischool.in",
    hours: "Mon–Sat · 10:00 AM – 7:00 PM",
    mapsQuery: "Fireblaze AI School Nandanvan Nagpur",
  },
  {
    name: "Sadar",
    role: "Centre",
    address:
      "3rd Floor, Kamptee Rd, above KTM Showroom, Tent Line, Mohan Nagar, Nagpur, Maharashtra 440001",
    phone: "+91 94041 79952",
    email: "fn3@fireblazeaischool.in",
    hours: "Mon–Sat · 10:00 AM – 7:00 PM",
    mapsQuery: "Fireblaze AI School Sadar Nagpur",
  },
];

export const CONTACT = {
  general: "info@fireblazeaischool.in",
  placementTeam: "placementcell@fireblazeaischool.in",
  community: "community@fireblazeaischool.in",
  primaryPhone: CENTERS[0].phone,
};

/**
 * Social profiles. Only links that could be verified from official sources are
 * flagged `verified: true`; the rest are withheld from the footer rather than
 * guessed. Add confirmed URLs here and they appear automatically.
 */
export type Social = { label: string; href: string; verified: boolean };

export const SOCIALS: Social[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/aniruddhakalbande/",
    verified: true,
  },
  { label: "YouTube", href: "", verified: false },
  { label: "Instagram", href: "", verified: false },
  { label: "X", href: "", verified: false },
];

export const verifiedSocials = () => SOCIALS.filter((s) => s.verified && s.href);

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: "Programs",
    links: [
      { label: "All Career Programs", href: "/programs" },
      { label: "Data Science & GenAI (PGP)", href: "/programs/pgp-data-science-analytics-genai" },
      { label: "AI-Powered Full Stack — MERN", href: "/programs/ai-full-stack-mern" },
      { label: "AI-Powered Full Stack — Python", href: "/programs/ai-full-stack-python" },
      { label: "AI-Powered Full Stack — ASP.NET", href: "/programs/ai-full-stack-aspnet" },
      { label: "AI-Powered Data Analytics", href: "/programs/ai-data-analytics" },
      { label: "AI-Powered Data Science", href: "/programs/ai-data-science" },
      { label: "Forward Deployment Engineering", href: "/programs/applied-ai-forward-deployment" },
      { label: "AI Marketing Pro", href: "/programs/ai-marketing-pro" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Fireblaze Learn app", href: "/fireblaze-learn" },
      { label: "Self-Paced Courses", href: "/self-paced" },
      { label: "Learning Journey", href: "/#journey" },
      { label: "Placements", href: "/placements" },
      { label: "Student Stories", href: "/#stories" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "CampusX Ambassadors", href: "/campusx" },
      { label: "Events & Tech League", href: "/events" },
      { label: "Industry Talks", href: "/events#talks" },
      { label: "Hackathons", href: "/events#hackathons" },
      { label: "For Colleges", href: "/about#partners" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Our Centres", href: "/contact#centres" },
      { label: "Contact", href: "/contact" },
      { label: "Careers", href: "/about#careers" },
      { label: "Privacy Policy", href: "/legal/privacy" },
      { label: "Terms & Conditions", href: "/legal/terms" },
    ],
  },
];

export const SITE_URL = "https://fireblazeaischool.in";
export { BRAND };
