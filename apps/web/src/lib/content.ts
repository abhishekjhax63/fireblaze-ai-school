/**
 * Verified Fireblaze content.
 *
 * Everything in this file is sourced from fireblazeaischool.in (homepage,
 * about, courses, self-paced, fireblaze-learn, contact). Nothing here is
 * invented. Where an item cannot be verified it is omitted rather than
 * rendered as a fabricated figure.
 */

import type { AssetKey } from "@/lib/assets";

export const HERO_PANEL = [
  { value: "Since 2017", label: "Teaching in Nagpur" },
  { value: "8 Career Programs", label: "Classroom & live online" },
  { value: "3 Learning Centres", label: "Nagpur, Maharashtra" },
];

/**
 * The live information ticker.
 *
 * Every line is a verified statement drawn from the same sources as the rest of
 * this file — the app's official feature set, the published centres and fees,
 * and the documented event posters. No live event or deadline is invented; the
 * one dated item below is printed on the supplied poster itself.
 */
export const TICKER: string[] = [
  "Fireblaze Learn is live on Google Play — India's Skill Proof Network",
  "Self-paced courses from ₹1,999",
  "8 career programs across data science, AI and full stack development",
  "Campus Ambassador applications are open inside the app",
  "Hackathons and ideathons in the app — filter by city and mode",
  "A free community of 10,000+ tech members",
  "3 Nagpur centres: Mate Square, Nandanvan and Sadar",
  "Guest session: Think Global, Start in Nagpur — 13 December 2026, Mate Square",
];

export const TRUST_STATS = [
  { value: 20000, suffix: "+", label: "Learners trained", note: "Since 2017" },
  { value: 350, suffix: "+", label: "Professionals upskilled", note: "Corporate training" },
  { value: 3, suffix: "", label: "Nagpur centres", note: "Mate Square · Nandanvan · Sadar" },
  { value: 39, suffix: "+", label: "Companies hiring alumni", note: "Reported outcomes" },
];

export const ECOSYSTEM = [
  {
    key: "individuals",
    title: "Individuals",
    body: "Career programs for students, graduates and working professionals, taught in Nagpur classrooms and live online across Maharashtra, plus short self-paced courses from ₹1,999.",
    stat: "20,000+ learners · 8 programs",
  },
  {
    key: "companies",
    title: "Companies",
    body: "On-site and live online upskilling for working teams in data analytics, business intelligence and Generative AI, scoped around your own workflows rather than a generic deck.",
    stat: "350+ professionals · 4 industries",
  },
  {
    key: "colleges",
    title: "Colleges",
    body: "MOU-based cohort training on campus, faculty development programs, capstone demo days and co-branded certificates under our NASSCOM partnership.",
    stat: "250+ students · 120+ faculty",
  },
  {
    key: "employers",
    title: "Employers",
    body: "Hire project-ready candidates at no cost. You see the portfolio and the capstone before the interview, so you are assessing work rather than a resume.",
    stat: "Zero cost · 39 companies",
  },
];

export const SKILL_CARDS = [
  {
    n: "01",
    title: "Learn by Building",
    body: "Every module ends in something that runs: a dashboard, a model, an application. You leave each week with work, not notes.",
    points: ["Project-first curriculum", "Small classroom batches", "Code reviews each week"],
  },
  {
    n: "02",
    title: "Industry-Relevant Skills",
    body: "Curriculum built on the tools teams actually use across data, analytics, full stack development and Generative AI, aligned to NASSCOM skill standards for our flagship program.",
    points: ["NASSCOM partner · PGP", "Toolset refreshed with the field", "Capstones from real briefs"],
  },
  {
    n: "03",
    title: "Career Development",
    body: "Career preparation is integrated from month one rather than appended at the end: resume engineering, mock interviews, group discussions and communication training.",
    points: ["Mock interviews with feedback", "LinkedIn and resume work", "Placement assistance, never a guarantee"],
  },
];

export const PLACEMENT = {
  stats: [
    { value: "1,000+", label: "Learners placed with assistance" },
    { value: "18 LPA", label: "Highest package (verified)" },
    { value: "1,259", label: "Hiring partners network" },
    { value: "5,000+", label: "AI community members" },
  ],
  bullets: [
    "Structured interview preparation: technical rounds, HR rounds, group discussions",
    "Internship opportunities during the program",
    "Career acceleration support for working professionals switching domains",
    "Honest outcomes reporting: we never promise a placement guarantee",
  ],
  disclaimer:
    "All statistics are published only after verification. Ask for the latest placement report during counselling.",
};

/** Fireblaze Learn — India's Skill Proof Network. Official feature set. */
export const APP = {
  tagline: "India's Skill Proof Network",
  headline: "Don't just learn skills. Prove them.",
  intro:
    "A free Android app where students and aspiring professionals learn, practise, compete and build a visible record of what they can actually do.",
  facts: ["Free on Android", "Open to everyone, not only Fireblaze students", "10,000+ member tech community"],
  tabs: ["Home", "Learn", "Practice", "Arena", "Community", "Career"],
  leagues: ["Ember", "Flame", "Blaze", "Inferno", "Nova", "Phoenix"],
  features: [
    {
      title: "Daily challenges",
      body: "A daily quiz by topic. Every wrong answer shows the concept, the worked solution and a shortcut.",
    },
    {
      title: "XP, streaks & 33 badges",
      body: "Earn XP from challenges, lessons and community answers. Build a streak, unlock badges for consistency and results.",
    },
    {
      title: "Weekly leagues",
      body: "Climb from Ember through Flame, Blaze, Inferno and Nova to Phoenix, where the top of each league moves up.",
    },
    {
      title: "Leaderboards, filtered",
      body: "See where you stand among everyone, in your city, or in your own college.",
    },
    {
      title: "Hackathons & ideathons",
      body: "Hackathons, ideathons and case studies you can filter by city and mode, many hosted by Campus Ambassadors.",
    },
    {
      title: "Career hub",
      body: "Full-time, internship and contract roles that show which required skills you already have, and track your applications.",
    },
  ],
  live: [
    "Courses with video lessons and progress",
    "Practice path, solo or with squads",
    "Daily challenges with full explanations",
    "XP, streaks and 33 badges",
    "Weekly leagues, Ember to Phoenix",
    "Leaderboards by city and college",
    "Community forum with accepted answers",
    "Hackathons, ideathons and case studies",
    "Career hub: roles, skill match, application tracking",
    "Refer and earn rewards",
    "Campus Ambassador applications",
  ],
  next: [
    "Skill Passport profile",
    "Project submissions and portfolio",
    "Evidence-backed assessments",
    "Shareable skill profiles with QR",
  ],
  later: [
    "Verified competency assessments",
    "Inter-college competitions",
    "College dashboards",
    "Recruiter discovery",
  ],
  skillPassport:
    "A permanent digital record of what you have learned, practised and proven. It is on the roadmap, not yet in the app.",
};

/** Campus Ambassador program (CampusX). */
export const CAMPUSX = {
  intro:
    "Students apply in the app to become Campus Ambassadors and run activity on their campus — workshops, hackathons, ideathons and the Fireblaze Tech League, with support from the community team.",
  points: [
    "Represent Fireblaze on your campus",
    "Host workshops, hackathons and ideathons",
    "Build leadership and event experience",
    "Earn XP and rewards through the app",
    "Route campus questions to the community team",
    "Grow a cohort of learners at your college",
  ],
  proposedNote:
    "Proposed for this redesign — clearly separated from what exists today. Fireblaze already accepts Campus Ambassador applications in the app; the dashboard below is a proposal.",
  proposedDashboard: [
    { n: "01", title: "Ambassador profile & ID", body: "Verified campus identity, college, cohort year and ambassador ID." },
    { n: "02", title: "Assigned tasks", body: "Tasks pushed by the community team with clear acceptance criteria and deadlines." },
    { n: "03", title: "Task submission", body: "Upload proof — photos, links, attendance — directly from the app." },
    { n: "04", title: "Verification status", body: "Pending, approved or revision-requested, with reviewer notes." },
    { n: "05", title: "XP earned", body: "Approved submissions credit XP into the same Arena economy." },
    { n: "06", title: "Referral tracking", body: "Track invites from your campus into the app and programs." },
    { n: "07", title: "Event registrations", body: "Register and manage campus events you are hosting." },
    { n: "08", title: "College leaderboard", body: "Your campus ranked against others on verified activity." },
    { n: "09", title: "Announcements", body: "Direct line from the Fireblaze community team." },
    { n: "10", title: "Achievement history", body: "A permanent record of what you organised and completed." },
  ],
};

export const TECH_LEAGUE = {
  intro:
    "The Fireblaze Tech League is a build competition that runs roughly once a month: one real industry problem, 21 days to build a solution, then a full day of demos judged by working professionals.",
  steps: [
    { n: "01", title: "A real brief", body: "A problem statement sourced from industry, corporate engagements and partner colleges." },
    { n: "02", title: "21 days to build", body: "Teams build against the brief, with mentor checkpoints along the way." },
    { n: "03", title: "Demo day", body: "A full day of demos judged by working professionals." },
    { n: "04", title: "Into the portfolio", body: "Entries become the work an employer reads instead of a resume." },
  ],
  note: "Season dates and the current problem statement are published on the official Tech League page.",
};

export const ENGAGEMENTS = [
  {
    kind: "Corporate",
    title: "Generative AI for every department",
    org: "Basant Agro Tech",
    meta: "~50 professionals · 11–12 Sept 2026 · On-site, Nagpur",
    body: "A two-day on-site AI for Productivity program for Marketing, Sales, HR, Admin, Purchase and Production, with a separate use-case set per department across ChatGPT, Claude and Gemini.",
  },
  {
    kind: "Corporate",
    title: "AI for senior, experienced teams",
    org: "Solar Industries",
    meta: "150+ professionals · Live online · 10–20 yrs experience",
    body: "A live online session on Generative AI use-cases, explicitly not an AI-101 talk: where these tools genuinely fit into workflows people have run for two decades.",
  },
  {
    kind: "Corporate",
    title: "Power BI for finance, HR and MIS",
    org: "Navbharat Media",
    meta: "50+ professionals · August 2026 · Mumbai, Pune & Nagpur",
    body: "Two full-day Power BI sessions delivered live online to the Mumbai and Pune offices and in person at Nagpur, building dashboards on real business data.",
  },
  {
    kind: "Corporate",
    title: "Excel analytics for a bank",
    org: "ICICI Bank",
    meta: "100+ professionals · BKC, Mumbai · Finance & accounts",
    body: "A Microsoft Excel Analytics program for the main branch at BKC, covering advanced formulas, pivot tables, data cleaning and reporting drawn from day-to-day roles.",
  },
  {
    kind: "Colleges",
    title: "Value-added course across two departments",
    org: "KDK College of Engineering",
    meta: "250+ students · 6–18 July 2026 · 25 hours",
    body: "A 25-hour course delivered to Computer Science (\"CS & IT Career Foundations\") and to AI & Data Science (\"Applied AI and Generative AI\"), running inside the academic term.",
  },
  {
    kind: "Colleges",
    title: "Faculty development, not just student training",
    org: "KDK & YCCE",
    meta: "120+ faculty · May & June 2026",
    body: "Four faculty development programs in 2026: future-ready education and synthetic data creation using prompt engineering at KDK, and industrial automation using AI and IoT for E&TC at YCCE.",
  },
  {
    kind: "Colleges",
    title: "University-level collaboration",
    org: "RTMNU",
    meta: "MOU AY 2026–27 · KITS Ramtek",
    body: "An ongoing academic collaboration with the Department of Mathematics at Rashtrasant Tukadoji Maharaj Nagpur University, with a new MOU signed for Academic Year 2026-2027, alongside an MOU with KITS Ramtek.",
  },
  {
    kind: "Community",
    title: "Judging your hackathons",
    org: "KITS Ramtek & Priyadarshini College of Engineering",
    meta: "2 institutions · Aug & Sept 2026 · ~50 teams at PCE",
    body: "Aniruddha Kalbande served as Chief Guest and Jury for the Internal Smart India Hackathon 2026, evaluating around 50 student teams at PCE alone.",
  },
];

export const INDUSTRY_TALKS = [
  {
    title: "Fireside Chat · AI, Innovation & Business Transformation",
    guest: "Anirban J. Gupta",
    role: "Business Development Manager, Innovation, TCS",
  },
  {
    title: "Fireside Chat · Power BI & Analytics",
    guest: "Abhilash Pullakanti",
    role: "Tech Lead, Analytics, Diggibyte Technologies",
  },
  {
    title: "How to Master AI Video Generation",
    guest: "Ankit Banait",
    role: "Creative Manager, Smallcase",
  },
];
export const INDUSTRY_TALKS_COUNT = 13;

/**
 * Sessions documented by the supplied event posters. Every field below is
 * printed on the poster itself — no attendees, outcomes, statistics,
 * testimonials or quotes are invented.
 */
export const POSTER_EVENTS: {
  title: string;
  kind: string;
  speaker: string;
  speakerRole: string;
  meta: string;
  poster: AssetKey;
}[] = [
  {
    kind: "Guest session",
    title: "Think Global, Start in Nagpur — Careers in the Age of AI",
    speaker: "Ashish Bhambhani",
    speakerRole: "Google · Zurich, Switzerland",
    meta: "13 December 2026 · Fireblaze, Mate Square, Nagpur",
    poster: "guestLecture",
  },
  {
    kind: "Workshop · Powered by TiE Nagpur",
    title: "AI Systems to Run and Scale a Business",
    speaker: "Shivam Khandelwal",
    speakerRole: "Powered by TiE Nagpur",
    meta: "Saturday 21 November · 2:00–3:30 pm · Fireblaze AI School, Mate Square, Nagpur",
    poster: "workshop",
  },
];

export const COLLEGE_PARTNERS = [
  "KDK College of Engineering",
  "Yeshwantrao Chavan College of Engineering",
  "Rashtrasant Tukadoji Maharaj Nagpur University",
  "KITS Ramtek",
  "Priyadarshini College of Engineering",
];

export const HIRING_COMPANIES = [
  "Mastersoft",
  "Persistent Systems",
  "Arista Systems",
  "GlobalLogic",
  "Data to Biz",
  "Livway",
  "Celebal Technologies",
  "ImmverseAI",
];

export const FAQ: { q: string; a: string; group: "Programs" | "Fees" | "Learn App" | "Outcomes" }[] = [
  {
    q: "Which programs does Fireblaze AI School offer?",
    a: "Eight career programs: the 6-month Post Graduate Program in Data Science & Analytics with GenAI, three 4-month AI-Powered Full Stack Development courses (MERN, Python and ASP.NET), the 5-month Professional Certification in AI-Powered Data Analytics, the 5-month Professional Certification in AI-Powered Data Science, the 26-week Applied AI Forward Deployment Engineering Program and the 3-month AI Marketing Pro course.",
    group: "Programs",
  },
  {
    q: "Who can join a career program?",
    a: "College students from any branch (CS, IT, AIML, AIDS, E&TC, Electronics, BCA, BSc, BCom, MBA), fresh graduates, and working professionals with 1–5 years of experience. No prior coding background is required for the PGP in Data Science & Analytics.",
    group: "Programs",
  },
  {
    q: "What are the learning modes?",
    a: "Career programs run as classroom batches at three Nagpur centres — Mate Square (Head Office), Nandanvan and Sadar — and most also run as live online batches for learners across Maharashtra. The Applied AI Forward Deployment Engineering Program runs on weekends.",
    group: "Programs",
  },
  {
    q: "How long are the programs?",
    a: "The PGP in Data Science & Analytics runs 6 months, the three full stack courses 4 months, both Professional Certifications 5 months, Applied AI Forward Deployment 26 weeks (weekends) and AI Marketing Pro 3 months.",
    group: "Programs",
  },
  {
    q: "What is the fee, and is GST included?",
    a: "The PGP in Data Science & Analytics costs ₹89,000, the AI-Powered Full Stack Development course and both Professional Certifications cost ₹75,000 each, AI Marketing Pro costs ₹55,000, and the Applied AI Forward Deployment Engineering Program is ₹99,000 online or ₹1,29,999 for the Nagpur classroom cohort. Every fee includes 18% GST with no hidden charges, and EMI options are available.",
    group: "Fees",
  },
  {
    q: "Is there a certificate?",
    a: "Yes. Each career program carries a program certificate, and NASSCOM co-branded certificates apply to the PGP cohort work delivered under that partnership. Self-paced courses include a certificate of completion.",
    group: "Programs",
  },
  {
    q: "Does Fireblaze guarantee placement?",
    a: "No. Fireblaze provides structured placement assistance — resume building, mock interviews, group discussions, communication training and connections to hiring partners — and is explicit that it does not offer placement guarantees.",
    group: "Outcomes",
  },
  {
    q: "What is Fireblaze Learn?",
    a: "A free Android app from Fireblaze AI School, positioned as India's Skill Proof Network. You take courses, answer a daily quiz, earn XP and streak badges, compete in leagues and on leaderboards, learn with squads, join hackathons, and unlock internships and job applications once you complete the required skills and are eligible. It is open to anyone, not only enrolled students.",
    group: "Learn App",
  },
  {
    q: "Is Fireblaze Learn free, and do I need to be a student?",
    a: "Yes, it is free to download on Google Play and free to join, and it is open to everyone: college students, freshers and working professionals, from any city. The self-paced courses are paid separately.",
    group: "Learn App",
  },
  {
    q: "How does the Campus Ambassador program work?",
    a: "Students apply in the app to become Campus Ambassadors and run activity on their campus, such as workshops, hackathons and ideathons, with support from the Fireblaze community team. For a formal partnership, see the college partnerships route or email community@fireblazeaischool.in.",
    group: "Learn App",
  },
  {
    q: "Can my college partner with Fireblaze?",
    a: "Yes. Fireblaze runs MOU-based vocational training for colleges: cohort batches for 2nd and 3rd-year students, faculty development programs, capstone projects with demo days, and co-branded certificates under the NASSCOM partnership, at fixed batch pricing. Partners include KDK College of Engineering, YCCE, RTMNU and KITS Ramtek.",
    group: "Programs",
  },
  {
    q: "Are the self-paced courses different from career programs?",
    a: "They solve different problems. Self-paced courses teach one specific skill, online, at your own pace, from ₹1,999, with no live classes and no placement assistance. Career programs lead to a job in data, AI or development, run with live classes over 3 to 9 months, and include placement assistance for eligible students.",
    group: "Learn App",
  },
];

export const FAQ_GROUPS = ["Programs", "Fees", "Learn App", "Outcomes"] as const;
