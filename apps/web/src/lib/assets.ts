/**
 * CENTRALISED ASSET MANIFEST
 *
 * Every image on the site is referenced through this file, so a photograph can
 * be swapped by dropping a file into `public/assets/<folder>/` and updating one
 * `src` value here.
 *
 * Any slot whose `src` is `null` is simply not rendered — nothing is faked
 * with stock imagery or AI-generated people.
 *
 * Required folders (mirrors the requested structure):
 *   public/assets/brand/  founder/  team/  students/  events/
 *   classrooms/  programs/  testimonials/  textures/
 */

export type AssetFolder =
  | "brand"
  | "founder"
  | "team"
  | "students"
  | "events"
  | "classrooms"
  | "programs"
  | "testimonials"
  | "textures";

export type AssetSlot = {
  key: string;
  folder: AssetFolder;
  /** Exact filename expected inside `public/assets/<folder>/`. */
  required: string;
  /** What the photo needs to show — used as the placeholder caption. */
  label: string;
  /** CSS aspect-ratio string, e.g. "3 / 2". */
  ratio: string;
  /** Present once a real file is dropped in. */
  src: string | null;
};

const slot = (
  key: string,
  folder: AssetFolder,
  required: string,
  label: string,
  ratio: string,
  src: string | null = null,
): AssetSlot => ({ key, folder, required, label, ratio, src });

export const ASSETS = {
  /* ---------------------------------------------------------------- brand */
  logoMark: slot("logoMark", "brand", "fireblaze-mark.svg", "Original Fireblaze logo mark", "1 / 1", "/brand/fireblaze-mark.svg"),
  logoWordmark: slot("logoWordmark", "brand", "fireblaze-wordmark.svg", "Fireblaze wordmark", "4 / 1", "/brand/fireblaze-wordmark.svg"),
  appQr: slot("appQr", "brand", "fireblaze-learn-app-qr.png", "Google Play QR code for Fireblaze Learn", "1 / 1"),

  /* -------------------------------------------------------------- founder */
  founderPortrait: slot("founderPortrait", "founder", "aniruddha-kalbande-portrait.webp", "Portrait of Aniruddha Abhay Kalbande, Founder", "4 / 5"),
  founderAction: slot("founderAction", "founder", "aniruddha-kalbande-speaking.webp", "Founder speaking at an industry session", "3 / 2"),

  /* ----------------------------------------------------------------- team */
  teamMateSquare: slot("teamMateSquare", "team", "team-mate-square.webp", "The Fireblaze team at the Mate Square centre", "16 / 9"),
  teamFaculty: slot("teamFaculty", "team", "team-faculty.webp", "Faculty and mentors", "3 / 2"),

  /* --------------------------------------------------------------- events */
  techLeague: slot("techLeague", "events", "tech-league-demo-day.webp", "Fireblaze Tech League demo day", "16 / 9"),
  hackathon: slot("hackathon", "events", "hackathon-teams.webp", "Hackathon teams building", "3 / 2"),
  workshop: slot("workshop", "events", "workshop-ai-systems-business.webp", "Event poster — AI Systems to Run and Scale a Business", "1280 / 1400", "/assets/events/workshop-ai-systems-business.webp"),
  guestLecture: slot("guestLecture", "events", "guest-session-think-global.webp", "Event poster — Think Global, Start in Nagpur", "1080 / 1350", "/assets/events/guest-session-think-global.webp"),
  awardCeremony: slot("awardCeremony", "events", "award-ceremony.webp", "Award ceremony or felicitation", "3 / 2"),
  campusSession: slot("campusSession", "events", "campus-session.webp", "Campus session at a partner college", "3 / 2"),
  mouSigning: slot("mouSigning", "events", "mou-vidarbha-global-foundation.webp", "Partnership / MoU signing ceremony, Nagpur", "1280 / 574", "/assets/events/mou-vidarbha-global-foundation.webp"),

  /* ----------------------------------------------------------- classrooms */
  classroomA: slot("classroomA", "classrooms", "classroom-batch-nagpur.webp", "Classroom batch certificate presentation, Nagpur", "4 / 3", "/assets/classrooms/classroom-batch-nagpur.webp"),
  classroomB: slot("classroomB", "classrooms", "classroom-02.webp", "Mentor reviewing student work", "2 / 3"),
  classroomC: slot("classroomC", "classrooms", "classroom-03.webp", "Project demo or presentation", "4 / 3"),

  /* ------------------------------------------------------------- students */
  studentPresenting: slot("studentPresenting", "students", "student-presenting.webp", "Student presenting a capstone project", "3 / 2"),
  studentWorking: slot("studentWorking", "students", "student-working.webp", "Student building during a session", "2 / 3"),
  studentGroup: slot("studentGroup", "students", "student-group.webp", "Students collaborating on a project", "4 / 3"),

  /* ------------------------------------------------------------- programs */
  programPgp: slot("programPgp", "programs", "pgp-data-science-analytics.webp", "PGP in Data Science & Analytics with GenAI", "16 / 10"),
  programFullStack: slot("programFullStack", "programs", "ai-full-stack-development.webp", "AI-Powered Full Stack Development", "16 / 10"),
  programAnalytics: slot("programAnalytics", "programs", "ai-data-analytics.webp", "Professional Certification in AI-Powered Data Analytics", "16 / 10"),
  programDataScience: slot("programDataScience", "programs", "ai-powered-data-science.webp", "AI-Powered Data Science programme", "1254 / 1241", "/assets/programs/ai-powered-data-science.webp"),
  programForwardDeployed: slot("programForwardDeployed", "programs", "forward-deployment.webp", "Applied AI Forward Deployment Engineering", "16 / 10"),
  programMarketing: slot("programMarketing", "programs", "ai-marketing-pro.webp", "AI Marketing Pro", "16 / 10"),

  /* --------------------------------------------------------- testimonials */
  testimonialA: slot("testimonialA", "testimonials", "student-story-01.webp", "Consented alumni portrait 01", "3 / 4"),
  testimonialB: slot("testimonialB", "testimonials", "student-story-02.webp", "Consented alumni portrait 02", "3 / 4"),
  testimonialC: slot("testimonialC", "testimonials", "student-story-03.webp", "Consented alumni portrait 03", "3 / 4"),
  testimonialD: slot("testimonialD", "testimonials", "student-story-04.webp", "Consented alumni portrait 04", "3 / 4"),
  testimonialE: slot("testimonialE", "testimonials", "student-story-05.webp", "Consented alumni portrait 05", "3 / 4"),

  /* -------------------------------------------------------------- camera */
  selfPacedStill: slot("selfPacedStill", "textures", "self-paced-lesson-still.webp", "A frame from inside a self-paced lesson", "16 / 9"),
} satisfies Record<string, AssetSlot>;

export type AssetKey = keyof typeof ASSETS;

export const asset = (key: AssetKey): AssetSlot => ASSETS[key];

export const assetSrc = (key: AssetKey): string | null => ASSETS[key].src;

/** Every slot that still needs a real file, grouped by folder. */
export function missingAssets() {
  const out: Record<string, AssetSlot[]> = {};
  for (const s of Object.values(ASSETS) as AssetSlot[]) {
    if (!s.src) (out[s.folder] ??= []).push(s);
  }
  return out;
}

export const assetFolderPath = (folder: AssetFolder) =>
  `public/assets/${folder}/`;
