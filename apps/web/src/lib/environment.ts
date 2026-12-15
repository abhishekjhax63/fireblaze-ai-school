/**
 * The cinematic environment timeline.
 *
 * One continuous journey from daylight to sunrise, keyed to scroll progress —
 * not a phase toggle and not a theme switch. Each keyframe declares the sky
 * gradient (three stops + a focus height) and how "dark" the environment has
 * become, which is what the design tokens are interpolated from.
 *
 * All colour work happens in plain sRGB so the result can be written straight
 * back to CSS custom properties on <html>.
 */

export type RGB = [number, number, number];
export type RGBA = [number, number, number, number];

type Stage = {
  /** Scroll progress, 0..1. */
  p: number;
  /** Label, surfaced as a small readout in the environment. */
  label: string;
  /** Vertical centre of the sky gradient, in %. */
  focus: number;
  /** Gradient stops: inner (brightest) → mid → edge. */
  inner: RGB;
  mid: RGB;
  edge: RGB;
  /** 0 = daylight interface, 1 = obsidian interface. */
  darkness: number;
  /** 0 = neutral glass, 1 = champagne/golden glass (golden hour, sunset, sunrise). */
  warmth: number;
};

/** The journey. Daylight → golden hour → sunset → blue hour → midnight → sunrise. */
export const STAGES: Stage[] = [
  { p: 0.0, label: "Daylight", focus: 5, inner: [251, 253, 255], mid: [214, 232, 250], edge: [164, 202, 234], darkness: 0, warmth: 0 },
  { p: 0.16, label: "Golden hour", focus: 11, inner: [255, 247, 235], mid: [255, 224, 187], edge: [239, 176, 127], darkness: 0.06, warmth: 0.6 },
  { p: 0.32, label: "Sunset", focus: 21, inner: [255, 210, 160], mid: [238, 132, 82], edge: [78, 38, 72], darkness: 0.4, warmth: 1 },
  { p: 0.5, label: "Blue hour", focus: 30, inner: [142, 166, 214], mid: [51, 72, 127], edge: [13, 19, 48], darkness: 1, warmth: 0.22 },
  { p: 0.66, label: "Midnight", focus: 40, inner: [26, 38, 72], mid: [8, 13, 31], edge: [3, 5, 13], darkness: 1, warmth: 0 },
  { p: 0.82, label: "Deep night", focus: 46, inner: [11, 17, 48], mid: [4, 6, 15], edge: [1, 2, 4], darkness: 1, warmth: 0 },
  { p: 0.93, label: "Pre-dawn", focus: 60, inner: [36, 31, 58], mid: [13, 11, 24], edge: [4, 3, 8], darkness: 1, warmth: 0.12 },
  { p: 1.0, label: "Sunrise", focus: 76, inner: [255, 215, 156], mid: [169, 78, 60], edge: [21, 13, 28], darkness: 0.85, warmth: 0.9 },
];

/** Interface tokens at full daylight and at midnight; everything between is a lerp. */
const LIGHT = {
  ink: [242, 246, 251] as RGB,
  text: [13, 20, 32] as RGB,
  textSoft: [13, 20, 32, 0.62] as RGBA,
  surface: [255, 255, 255, 0.5] as RGBA,
  glassBorder: [255, 255, 255, 0.72] as RGBA,
  glassHi: [255, 255, 255, 0.9] as RGBA,
  line: [13, 20, 32, 0.13] as RGBA,
  accent: [217, 46, 25] as RGB,
};

const DARK = {
  ink: [5, 8, 16] as RGB,
  text: [240, 245, 255] as RGB,
  textSoft: [222, 232, 255, 0.68] as RGBA,
  surface: [16, 22, 40, 0.46] as RGBA,
  glassBorder: [255, 255, 255, 0.16] as RGBA,
  glassHi: [255, 255, 255, 0.26] as RGBA,
  line: [255, 255, 255, 0.14] as RGBA,
  accent: [255, 133, 43] as RGB,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const mixRGB = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

const mixRGBA = (a: RGBA, b: RGBA, t: number): RGBA => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
  lerp(a[3], b[3], t),
];

const rgb = (c: RGB) =>
  `rgb(${c.map((v) => Math.round(v)).join(" ")})`;
const rgba = (c: RGBA) =>
  `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${c[3].toFixed(3)})`;

export type EnvState = {
  label: string;
  vars: Record<string, string>;
};

/**
 * Sample the timeline at a scroll progress and return the CSS custom properties
 * the environment should carry.
 */
export function sampleEnvironment(progress: number): EnvState {
  const p = clamp01(progress);

  let i = 0;
  for (let k = 0; k < STAGES.length - 1; k++) {
    if (p >= STAGES[k].p && p <= STAGES[k + 1].p) {
      i = k;
      break;
    }
    if (p > STAGES[STAGES.length - 1].p) i = STAGES.length - 2;
  }

  const a = STAGES[i];
  const b = STAGES[i + 1];
  const span = Math.max(1e-6, b.p - a.p);
  const t = clamp01((p - a.p) / span);

  const focus = lerp(a.focus, b.focus, t);
  const inner = mixRGB(a.inner, b.inner, t);
  const mid = mixRGB(a.mid, b.mid, t);
  const edge = mixRGB(a.edge, b.edge, t);
  const darkness = lerp(a.darkness, b.darkness, t);
  const warmth = lerp(a.warmth, b.warmth, t);

  const text = mixRGB(LIGHT.text, DARK.text, darkness);
  const ink = mixRGB(LIGHT.ink, DARK.ink, darkness);
  const textSoft = mixRGBA(LIGHT.textSoft, DARK.textSoft, darkness);
  const surface = mixRGBA(LIGHT.surface, DARK.surface, darkness);
  const glassBorder = mixRGBA(LIGHT.glassBorder, DARK.glassBorder, darkness);
  const glassHi = mixRGBA(LIGHT.glassHi, DARK.glassHi, darkness);
  const line = mixRGBA(LIGHT.line, DARK.line, darkness);
  const accent = mixRGB(LIGHT.accent, DARK.accent, darkness);

  return {
    label: b.label,
    vars: {
      "--env-glow-inner": rgb(inner),
      "--env-glow-mid": rgb(mid),
      "--env-glow-outer": rgb(edge),
      "--env-focus": `${focus.toFixed(1)}%`,
      "--env-ink": rgb(ink),
      "--env-text": rgb(text),
      "--env-text-soft": rgba(textSoft),
      "--env-surface": rgba(surface),
      "--env-glass-border": rgba(glassBorder),
      "--env-glass-hi": rgba(glassHi),
      "--env-line": rgba(line),
      "--env-accent": rgb(accent),
      "--env-darkness": darkness.toFixed(3),
      "--env-warmth": warmth.toFixed(3),
    },
  };
}
