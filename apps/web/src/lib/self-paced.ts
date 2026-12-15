/**
 * Official Fireblaze self-paced courses.
 * Price: list ₹9,999, currently ₹1,999, inclusive of 18% GST.
 */

export type SelfPacedCourse = {
  slug: string;
  name: string;
  category: string;
  level: string;
  lessons: number;
  blurb: string;
  covers: string[];
  project: string;
};

export const SELF_PACED_PRICE = {
  offer: "₹1,999",
  list: "₹9,999",
  note: "All inclusive · 18% GST included",
};

export const SELF_PACED_INCLUDES = [
  "All lessons, on demand",
  "One graded capstone project with written feedback",
  "Doubt-solving chat support for one month from first login, replies within 1 working day",
  "Certificate of completion",
  "Access for as long as the platform runs",
];

export const SELF_PACED_COURSES: SelfPacedCourse[] = [
  {
    slug: "excel-data-analytics",
    name: "Excel for Data Analytics: From Messy Sheets to Dashboards",
    category: "Data Analytics",
    level: "No coding",
    lessons: 16,
    blurb:
      "Cleaning data, XLOOKUP, SUMIFS, PivotTables, Power Query and interactive dashboards.",
    covers: ["Data cleaning", "XLOOKUP", "SUMIFS", "PivotTables", "Power Query", "Dashboards"],
    project: "A graded interactive dashboard built on a real, messy dataset.",
  },
  {
    slug: "python-data-science",
    name: "Python for Data Science & Analytics: Learn From Zero",
    category: "Data Science",
    level: "Beginner friendly",
    lessons: 18,
    blurb:
      "Python basics through pandas, visualisation, statistics and a first scikit-learn model.",
    covers: ["Python basics", "pandas", "Visualisation", "Statistics", "scikit-learn"],
    project: "A graded notebook project end to end.",
  },
  {
    slug: "prompt-engineering",
    name: "Prompt Engineering for Beginners: Get Better Answers From AI",
    category: "Prompting",
    level: "No coding",
    lessons: 15,
    blurb:
      "How language models predict text, why prompts fail, few-shot and step-by-step prompting, tokens, context windows and temperature.",
    covers: ["How LLMs predict text", "Prompt failure modes", "Few-shot prompting", "Step-by-step reasoning", "Tokens & context"],
    project: "A graded prompt library with documented before/after results.",
  },
  {
    slug: "retrieval-augmented-generation",
    name: "RAG Course: Build AI That Answers From Your Own Documents",
    category: "Applied AI",
    level: "Certificate",
    lessons: 20,
    blurb:
      "Embeddings and vector databases through hybrid search, re-ranking and RAGAS evaluation.",
    covers: ["Embeddings", "Vector databases", "Hybrid search", "Re-ranking", "RAGAS evaluation"],
    project: "A graded RAG system built over a real document set.",
  },
  {
    slug: "agentic-ai",
    name: "Agentic AI Course: Build AI Agents That Plan, Remember and Act",
    category: "Applied AI",
    level: "Advanced",
    lessons: 15,
    blurb:
      "Tool calling, agent memory, planning, reflection, multi-agent collaboration, supervisor architecture and MCP.",
    covers: ["Tool calling", "Agent memory", "Planning", "Reflection", "Multi-agent collaboration", "MCP"],
    project: "A graded multi-agent research system.",
  },
];

export const SELF_PACED_ORDER = [
  { n: 1, title: "New to data? Start with Excel or Python", body: "Excel needs no programming and suits most analyst-bound beginners. Python suits you if you want to move toward data science and are happy to learn to code." },
  { n: 2, title: "Start with Prompt Engineering if you do not code", body: "It is the only one of the AI courses with no programming prerequisite, and it explains the model behaviour the other two assume you understand." },
  { n: 3, title: "Then RAG, once you are comfortable in Python", body: "Retrieval is the foundation for most applied AI work, and it is where you learn to measure whether a system is actually any good." },
  { n: 4, title: "Then Agentic AI", body: "Agents extend retrieval with planning, memory and tools, so several lessons assume you already know how retrieval works." },
];

export const getSelfPaced = (slug: string) =>
  SELF_PACED_COURSES.find((c) => c.slug === slug);
