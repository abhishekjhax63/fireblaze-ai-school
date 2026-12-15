# Fireblaze AI School — Website

> **Ignite • Inspire • Innovate**
> A cinematic, scroll-driven rebuild of the Fireblaze AI School website (founded 2017, Nagpur).

This repository contains the **website** (`apps/web`). The website was built first, by
explicit decision, before the Fireblaze Learn mobile app and the Supabase backend
(see [Outstanding scope](#outstanding-scope)).

---

## 1. Quick start

```bash
cd apps/web
npm install
npm run dev        # http://localhost:3000
```

| Script          | Purpose                                   |
| --------------- | ----------------------------------------- |
| `npm run dev`   | Next.js dev server on port 3000           |
| `npm run build` | Production build (SSG for all content)    |
| `npm run start` | Serve the production build on port 3000   |
| `npm run lint`  | Next.js ESLint                            |

No environment variables are required to run the site as-is. If you add a
backend later, follow the [Environment](#6-environment) section.

---

## 2. Stack

- **Next.js 15** (App Router, `src/` directory, `@/*` path alias) · **React 19** · **TypeScript 5.9**
- **Tailwind CSS v4** (design tokens declared in `globals.css` via `@theme`)
- **React Three Fiber v9** + **drei v10** + **three r187** — the persistent 3D globe
- **GSAP** — the loading timeline · **Lenis** — smooth scroll
- **motion** (Framer Motion) — microinteractions · **lucide-react** — icons · **geist** — fonts

Everything is statically generated: the build emits 24 routes and prerenders all
eight program detail pages.

---

## 3. Architecture

The whole experience is driven by **one page-level canvas and one engine**, not by
per-section effects.

```
app/layout.tsx
├─ ScrollEngine      → scroll progress/velocity, section tracking, reveal observers
├─ SmoothScroll      → Lenis
├─ Environment       → fixed cinematic gradient layer (phase 0–4)
├─ SiteGlobe         → ONE persistent WebGL canvas (never unmounted)
├─ IntroLoader       → 5-stage logo loading experience
├─ SiteHeader / MenuOverlay / SectionIndicator / UtilityDock / SiteFooter
└─ {children}        → the route's sections
```

### 3.1 Persistent globe & camera stations

A single WebGL canvas is mounted once at the root and **never unmounts between
sections** — it behaves like a camera flying over a world. The camera position is
keyed to scroll position through 14 stations defined in
[`src/components/globe/camera-path.ts`](apps/web/src/components/globe/camera-path.ts)
(`STATIONS`, `stationToPosition`, `smooth01`).

### 3.2 Sections ↔ camera stations

Every section is wrapped in
[`SectionShell`](apps/web/src/components/sections/SectionShell.tsx), which carries
three attributes read by the engine:

- `data-section` — the engine's index of the section
- `data-index` — the human-facing number used by the "01 / 14" indicator
- `data-phase` — the environment phase (0 → 4) for this section

**Rule:** the 14 homepage sections map **1:1** to the 14 camera `STATIONS`. If you
reorder or insert a section, update its `index` prop *and* the matching entry in
`STATIONS`. Inner pages use [`PageHero`](apps/web/src/components/sections/PageHero.tsx)
so non-home routes still register `data-section` (the globe and environment stay
live on every page, pinned at `phase={0}`).

### 3.3 Environments & the cinematic phases

The background is a fixed layer whose CSS gradient is driven by `data-phase`
(0 → 4) on the root, following a light-to-dark arc across the page. Phase `4`
inverts the design tokens to obsidian via `:root[data-phase="4"]` in
[`globals.css`](apps/web/src/app/globals.css), which cascades to all content.
This is **scroll-controlled, not a theme toggle** — there is no light/dark switch.

All colours come from CSS custom properties (`--env-text`, `--env-surface`,
`--env-line`, `--env-glass-border`, `--env-glass-hi`, `--env-text-soft`,
`--env-accent`, `--env-ink`) so the whole UI re-tones with the environment.

### 3.4 Reveal & entrance primitives

- `[data-reveal]` / `[data-reveal="mask"]` gain `.is-in` when they scroll into
  view (one `IntersectionObserver` in `ScrollEngine`). Stagger with `--reveal-delay`.
- `[data-enter]` elements are held back by `html.fb-intro` until the loader
  releases the document — this gates the hero entrance.

### 3.5 Performance & fallbacks

- Per-frame values live in mutable objects ([`scene-store.ts`](apps/web/src/lib/scene-store.ts));
  low-frequency reactive state uses `useSyncExternalStore` → zero re-renders per frame.
- `prefers-reduced-motion` is honoured.
- On low-power devices the WebGL globe degrades to a 2D SVG fallback
  ([`GlobeFallback.tsx`](apps/web/src/components/globe/GlobeFallback.tsx)).

### 3.6 Source map

```
apps/web/src/
├─ app/                 # routes (home, programs, about, contact, legal, …)
├─ components/
│  ├─ brand/            # FireblazeMark (logo geometry lives in lib/brand.ts)
│  ├─ contact/          # EnquiryForm
│  ├─ engine/           # ScrollEngine, Environment, SmoothScroll
│  ├─ globe/            # the persistent canvas, camera path, shaders, fallback
│  ├─ loader/           # 5-stage intro loader + fragment logo assembly
│  ├─ nav/              # header, full-screen menu, indicator, dock, footer
│  ├─ programs/         # ProgramCard, ProgramExplorer
│  ├─ sections/         # the 14 homepage sections + SectionShell/PageHero
│  └─ ui/               # GlassCard, SectionLabel, MagneticButton, Counter, …
├─ hooks/
└─ lib/                 # content.ts, programs.ts, self-paced.ts, site.ts,
                        # brand.ts, assets.ts, scene-store.ts, ui.ts, …
```

**Content is data, not markup.** Programs, stats, FAQ, contacts, footer columns
etc. all live in `src/lib/*.ts`. Edit those files to change copy — components
render whatever the data says.

---

## 4. Pages

| Route                    | Contents                                                        |
| ------------------------ | --------------------------------------------------------------- |
| `/`                      | 14 sections: Hero → Final CTA/Footer                            |
| `/programs`              | Live search + category filter over all 8 programs               |
| `/programs/[slug]`       | 8 statically generated program detail pages                     |
| `/about`                 | Mission, founder, who we serve, partners, careers, centres      |
| `/placements`            | Stats, what's provided, hiring network, honesty disclaimer      |
| `/events`                | Tech League, engagements, industry talks, college partners      |
| `/community`             | Pillars, Fireblaze Learn, CampusX, industry talks               |
| `/campusx`               | Ambassador program + proposed dashboard                         |
| `/fireblaze-learn`       | App landing: facts, QR, tabs, features, roadmap                 |
| `/self-paced`            | Self-paced pricing, courses, includes, order                    |
| `/contact`               | Enquiry form (mailto), channels, hours, 3 centres with maps     |
| `/legal/privacy`         | Privacy policy (status: under review)                           |
| `/legal/terms`           | Terms & conditions (placement assistance ≠ guarantee)           |

---

## 5. Assets

### 5.1 What ships today

Only two folders contain real files:

```
apps/web/public/
├─ brand/      fireblaze-mark.svg · fireblaze-mark-white.svg · fireblaze-wordmark.svg
└─ textures/   earth_atmos_2048.jpg · earth_clouds_1024.png ·
               earth_lights_2048.png · earth_normal_2048.jpg · earth_specular_2048.jpg
```

### 5.2 The honest placeholder system

No stock photos and **no AI-generated people** are ever used. Every photographic
slot is declared in the central manifest
[`src/lib/assets.ts`](apps/web/src/lib/assets.ts) and rendered through
[`<SmartImage />`](apps/web/src/components/ui/SmartImage.tsx). A slot whose `src`
is `null` renders a `<Placeholder />` naming the **exact file** it is waiting for.

### 5.3 Missing assets (drop-in checklist)

Create these folders under `apps/web/public/assets/`, drop in each file, then set
the slot's `src` in `src/lib/assets.ts` (e.g. `src: "/assets/founder/aniruddha-kalbande-portrait.webp"`).

| Folder          | Required files                                                                                                       |
| --------------- | -------------------------------------------------------------------------------------------------------------------- |
| `brand/`        | `fireblaze-learn-app-qr.png`                                                                                          |
| `founder/`      | `aniruddha-kalbande-portrait.webp` · `aniruddha-kalbande-speaking.webp`                                              |
| `team/`         | `team-mate-square.webp` · `team-faculty.webp`                                                                        |
| `events/`       | `tech-league-demo-day.webp` · `hackathon-teams.webp` · `workshop-session.webp` · `guest-lecture.webp` · `award-ceremony.webp` · `campus-session.webp` |
| `classrooms/`   | `classroom-01.webp` · `classroom-02.webp` · `classroom-03.webp`                                                       |
| `students/`     | `student-presenting.webp` · `student-working.webp` · `student-group.webp`                                            |
| `programs/`     | `pgp-data-science-analytics.webp` · `ai-full-stack-development.webp` · `ai-data-analytics.webp` · `ai-data-science.webp` · `forward-deployment.webp` · `ai-marketing-pro.webp` |
| `testimonials/` | `student-story-01…05.webp` (portraits require student consent — see below)                                            |
| `textures/`     | `self-paced-lesson-still.webp`                                                                                        |

`missingAssets()` in `assets.ts` returns exactly this list, grouped by folder.

### 5.4 Brand geometry

The original logo is a rectilinear "F" defined once in
[`src/lib/brand.ts`](apps/web/src/lib/brand.ts) (`F_SEGMENTS`, `LOGO_BOX`) and
reused unchanged in three places so the brand never drifts: the inline
`<FireblazeMark />`, the loader's extruded fragment assembly, and the favicon.
**Do not distort or re-space the segments.**

### 5.5 Deliberate honesty constraints

- **Testimonials** (`/` Stories section) render five portraited slots labelled
  *"Awaiting consent"* — no invented names or quotes. Real ones go in once
  students consent.
- **Legal pages** carry an explicit *"under review"* status note.
- **Placements** copy states assistance is *never a guarantee*.
- The **contact form** performs a real `mailto:` — there is no fake backend.

---

## 6. Environment

The site currently needs **no environment variables**. When the backend is added,
place a `.env.local` in `apps/web/` and document keys there (typical set for the
planned Supabase backend):

```bash
# apps/web/.env.local  (not committed)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

`SITE_URL` and all contact/brand constants are centralised in
[`src/lib/site.ts`](apps/web/src/lib/site.ts) and
[`src/lib/brand.ts`](apps/web/src/lib/brand.ts).

---

## 7. Deployment

The app is a standard statically-rendered Next.js 15 project and deploys to any
Node host (Vercel, or `npm run build && npm run start` behind your own server).

```bash
cd apps/web
npm run build
npm run start      # serves on :3000
```

- Output: 24 routes, all prerendered; 8 program pages use `generateStaticParams`.
- `next.config.ts` enables AVIF/WebP image optimisation.
- Remember to add every file listed in [§5.3](#53-missing-assets-drop-in-checklist)
  before going live so no `<Placeholder />` ships to production.

---

## 8. Outstanding scope

Deferred by decision ("website first"):

- **Fireblaze Learn mobile app** — Expo / React Native, 5 navigation tabs, not yet started (`apps/mobile/` does not exist yet).
- **Supabase backend** — auth, submissions, app data — not yet started.

Until those exist, the site stays fully static and uses real `mailto:`/`tel:`
actions in place of any write endpoints.

---

## 9. Design rules (non-negotiable)

- Cinematic and editorial — **not** generic SaaS.
- The exact Fireblaze orange palette; **no purple/blue gradients**.
- Restrained glassmorphism only; film grain; scroll-controlled environment
  (**never** a light/dark toggle).
- The persistent globe must **never disappear and reappear** between sections.
- No faked assets, no invented testimonials, no fabricated numbers.
