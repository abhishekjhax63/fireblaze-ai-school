/**
 * The eight official Fireblaze AI School career programs.
 *
 * Every value here is taken from the official site (fireblazeaischool.in).
 * Durations, fees (current discounted price, list price in brackets, all
 * inclusive of 18% GST) and the tool/stack lists are official. Module-level
 * syllabi are shared during counselling, so the stack below is presented as
 * the official toolset rather than an invented week-by-week breakdown.
 */

export type ProgramCategory = "Data" | "Full Stack" | "AI Engineering" | "Marketing";

export type Program = {
  slug: string;
  name: string;
  shortName: string;
  badge: string;
  category: ProgramCategory;
  duration: string;
  mode: string;
  fee: string;
  feeList?: string;
  salaryBand?: string;
  summary: string;
  stack: string[];
  leadsTo: string[];
  eligibility: string;
  flagship?: boolean;
  isNew?: boolean;
};

export const PROGRAM_CATEGORIES: ProgramCategory[] = [
  "Data",
  "Full Stack",
  "AI Engineering",
  "Marketing",
];

export const PROGRAMS: Program[] = [
  {
    slug: "pgp-data-science-analytics-genai",
    name: "Post Graduate Program in Data Science & Analytics with GenAI",
    shortName: "PGP · Data Science & Analytics with GenAI",
    badge: "Flagship · NASSCOM Partner",
    category: "Data",
    duration: "6 months",
    mode: "Nagpur classroom · Live online",
    fee: "₹89,000",
    feeList: "₹1,09,000",
    salaryBand: "₹4–9 LPA typical fresher band",
    summary:
      "The complete journey from Excel and SQL to Machine Learning and Generative AI, for students and professionals who want a data career regardless of coding background.",
    stack: ["Python", "NumPy", "Pandas", "Matplotlib", "Excel", "SQL", "Machine Learning", "Generative AI"],
    leadsTo: ["Data Analyst", "Business Analyst", "Data Scientist"],
    eligibility:
      "College students from any branch (CS, IT, AIML, AIDS, E&TC, Electronics, BCA, BSc, BCom, MBA), fresh graduates and working professionals. No prior coding background required.",
    flagship: true,
  },
  {
    slug: "ai-full-stack-mern",
    name: "AI-Powered MERN Full Stack Development",
    shortName: "AI-Powered Full Stack · MERN",
    badge: "Flagship Program",
    category: "Full Stack",
    duration: "4 months",
    mode: "Nagpur classroom · Live online",
    fee: "₹75,000",
    feeList: "₹89,000",
    salaryBand: "₹4.2–4.6 LPA typical fresher band",
    summary:
      "Build, deploy and evaluate AI-powered web applications with a React front end and a MongoDB, Express, React and Node back end, adding RAG and agents.",
    stack: ["React / Next.js", "MongoDB", "Express", "Node.js", "REST APIs", "RAG and AI agents"],
    leadsTo: ["AI Application Developer", "Full Stack Developer", "Junior GenAI Engineer"],
    eligibility:
      "Open to college students, fresh graduates and working professionals. No prior development experience required — you start from fundamentals.",
  },
  {
    slug: "ai-full-stack-python",
    name: "AI-Powered Python Full Stack Development",
    shortName: "AI-Powered Full Stack · Python",
    badge: "Flagship Program",
    category: "Full Stack",
    duration: "4 months",
    mode: "Nagpur classroom · Live online",
    fee: "₹75,000",
    feeList: "₹89,000",
    salaryBand: "₹4.2–4.6 LPA typical fresher band",
    summary:
      "Build, deploy and evaluate AI-powered web applications with a React front end and a Python back end, adding RAG and agents.",
    stack: ["React / Next.js", "Python", "Django or FastAPI", "REST APIs", "RAG and AI agents"],
    leadsTo: ["AI Application Developer", "Full Stack Developer", "Junior GenAI Engineer"],
    eligibility:
      "Open to college students, fresh graduates and working professionals. No prior development experience required — you start from fundamentals.",
  },
  {
    slug: "ai-full-stack-aspnet",
    name: "AI-Powered ASP.NET Full Stack Development",
    shortName: "AI-Powered Full Stack · ASP.NET",
    badge: "Flagship Program",
    category: "Full Stack",
    duration: "4 months",
    mode: "Nagpur classroom · Live online",
    fee: "₹75,000",
    feeList: "₹89,000",
    salaryBand: "₹4.2–4.6 LPA typical fresher band",
    summary:
      "Build, deploy and evaluate AI-powered web applications with a React front end and an ASP.NET back end, adding RAG and agents.",
    stack: ["React / Next.js", "C#", "ASP.NET Core", "REST APIs", "RAG and AI agents"],
    leadsTo: ["AI Application Developer", "Full Stack Developer", "Junior GenAI Engineer"],
    eligibility:
      "Open to college students, fresh graduates and working professionals. No prior development experience required — you start from fundamentals.",
  },
  {
    slug: "ai-data-analytics",
    name: "Professional Certification in AI-Powered Data Analytics",
    shortName: "Certification · AI-Powered Data Analytics",
    badge: "Fastest Route to a Data Job",
    category: "Data",
    duration: "5 months",
    mode: "Nagpur classroom · Live online",
    fee: "₹75,000",
    feeList: "₹89,000",
    salaryBand: "₹3.5–6 LPA typical fresher band",
    summary:
      "The fastest honest route into a data career: Excel, SQL and Power BI, then Python and AI tools, built around real business dashboards.",
    stack: ["Excel", "SQL", "Power BI", "Python", "AI tools for analysis"],
    leadsTo: ["Data Analyst", "MIS Analyst", "BI Developer"],
    eligibility:
      "College students, fresh graduates and working professionals from any background. Suits learners who want an analyst or business-intelligence role rather than a modelling role.",
  },
  {
    slug: "ai-data-science",
    name: "Professional Certification in AI-Powered Data Science",
    shortName: "Certification · AI-Powered Data Science",
    badge: "Python, Stats & Machine Learning",
    category: "Data",
    duration: "5 months",
    mode: "Nagpur classroom · Live online",
    fee: "₹75,000",
    feeList: "₹89,000",
    summary:
      "A focused route into data science: the Python, Statistics and Machine Learning core on its own, for people targeting data scientist and modelling roles rather than reporting roles.",
    stack: ["Python", "Statistics", "Machine Learning", "Generative AI"],
    leadsTo: ["Data Scientist", "ML Associate", "Python Data Analyst"],
    eligibility:
      "Suits learners comfortable with Python basics who are targeting data scientist and modelling roles rather than reporting roles.",
  },
  {
    slug: "applied-ai-forward-deployment",
    name: "Applied AI Forward Deployment Engineering Program",
    shortName: "Applied AI Forward Deployment",
    badge: "New · For People Who Already Code",
    category: "AI Engineering",
    duration: "26 weeks · weekends",
    mode: "Live online · Nagpur classroom",
    fee: "₹99,000 online · ₹1,29,999 Nagpur",
    summary:
      "A 26-week weekend Forward Deployed Engineer course: production Python, data and API integration, RAG and agents, deployment and CI/CD, and the customer-facing craft of shipping AI into real environments.",
    stack: ["Python", "RAG & Agents", "Docker & CI/CD", "LLM Apps", "Data & API integration"],
    leadsTo: ["Forward Deployed Engineer", "AI Implementation Engineer", "Applied AI Engineer"],
    eligibility:
      "For working IT professionals with 1 to 8 years of experience who already write code.",
    isNew: true,
  },
  {
    slug: "ai-marketing-pro",
    name: "AI Marketing Pro",
    shortName: "AI Marketing Pro",
    badge: "New · No Coding Required",
    category: "Marketing",
    duration: "3 months",
    mode: "Nagpur classroom · Live online",
    fee: "₹55,000",
    summary:
      "A 3-month AI and digital marketing course for B.A., BBA, BMS and MBA graduates, freshers and career switchers: SEO, social media, Meta and Google Ads, content, marketing analytics, automation and Generative AI tools.",
    stack: ["SEO", "Meta & Google Ads", "Marketing Analytics", "Automation", "Generative AI"],
    leadsTo: ["Digital Marketing Executive", "Performance Marketing Executive", "SEO Executive", "Marketing Analyst"],
    eligibility:
      "For B.A., BBA, BMS and MBA graduates, freshers and career switchers. No technical background required.",
    isNew: true,
  },
];

export const getProgram = (slug: string) =>
  PROGRAMS.find((p) => p.slug === slug);

export const SYLLABUS_NOTE =
  "Every module ends in a build, and the module-level syllabus is shared during counselling. The tools listed are the official stack covered by the program.";

/** The five-stage experiential model, officially stated by Fireblaze. */
export const JOURNEY = [
  {
    n: "01",
    key: "learn",
    title: "Learn",
    line: "Concept-first sessions",
    body: "Concept-first classroom sessions in small offline batches. Fundamentals of data, code and statistics, explained until they actually make sense.",
  },
  {
    n: "02",
    key: "build",
    title: "Build",
    line: "Every module ends in a build",
    body: "Every module ends in a build: dashboards, models, applications. Your portfolio grows week by week, not at the end.",
  },
  {
    n: "03",
    key: "practice",
    title: "Practice",
    line: "Real Indian business cases",
    body: "Daily problem-solving, code reviews, and case studies from real Indian businesses across retail, banking, healthcare and logistics.",
  },
  {
    n: "04",
    key: "experience",
    title: "Experience",
    line: "Capstones and internships",
    body: "Capstone projects and internship opportunities put you inside real workflows before you ever face an interviewer.",
  },
  {
    n: "05",
    key: "launch",
    title: "Launch",
    line: "Interview and placement support",
    body: "Mock interviews, group discussions, communication and grooming sessions, and placement assistance to launch your IT career.",
  },
] as const;
