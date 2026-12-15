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

/**
 * The seven scroll bands the whole experience is choreographed against.
 * Each boundary below is a keyframe, so a band is the span between two
 * keyframes and every transition is a continuous interpolation, never a cut.
 *
 *   00–15%  daylight          15–30%  golden hour      30–45%  sunset
 *   45–60%  blue hour         60–80%  night            80–95%  deep space
 *   95–100% sunrise
 */
export const BANDS = [
  { id: "daylight", label: "Daylight", from: 0.0 },
  { id: "golden", label: "Golden hour", from: 0.15 },
  { id: "sunset", label: "Sunset", from: 0.3 },
  { id: "blue", label: "Blue hour", from: 0.45 },
  { id: "night", label: "Night", from: 0.6 },
  { id: "space", label: "Deep space", from: 0.8 },
  { id: "sunrise", label: "Sunrise", from: 0.95 },
] as const;

export type BandId = (typeof BANDS)[number]["id"];

/** The band a given scroll progress falls inside. */
export function bandAt(progress: number) {
  const p = clamp01(progress);
  let i = 0;
  for (let k = 0; k < BANDS.length; k++) if (p >= BANDS[k].from) i = k;
  return BANDS[i];
}

/** The journey. Daylight → golden hour → sunset → blue hour → night → space → sunrise. */
export const STAGES: Stage[] = [
  { p: 0.0, label: "Daylight", focus: 5, inner: [251, 253, 255], mid: [214, 232, 250], edge: [164, 202, 234], darkness: 0, warmth: 0 },
  { p: 0.15, label: "Golden hour", focus: 10, inner: [255, 246, 232], mid: [252, 220, 180], edge: [232, 166, 116], darkness: 0.05, warmth: 0.55 },
  { p: 0.3, label: "Sunset", focus: 20, inner: [255, 214, 166], mid: [233, 126, 84], edge: [86, 42, 88], darkness: 0.38, warmth: 0.95 },
  { p: 0.45, label: "Blue hour", focus: 30, inner: [148, 166, 214], mid: [54, 66, 128], edge: [17, 18, 52], darkness: 0.92, warmth: 0.26 },
  { p: 0.6, label: "Night", focus: 35, inner: [30, 40, 78], mid: [9, 13, 32], edge: [3, 4, 11], darkness: 1, warmth: 0.04 },
  { p: 0.8, label: "Deep space", focus: 43, inner: [9, 14, 40], mid: [3, 5, 13], edge: [1, 1, 3], darkness: 1, warmth: 0 },
  { p: 0.95, label: "Pre-dawn", focus: 52, inner: [24, 18, 40], mid: [9, 6, 18], edge: [3, 2, 6], darkness: 1, warmth: 0.16 },
  { p: 1.0, label: "Sunrise", focus: 74, inner: [255, 218, 162], mid: [175, 84, 62], edge: [26, 16, 30], darkness: 0.82, warmth: 0.9 },
];

/** Interface tokens at full daylight and at midnight; everything between is a lerp. */
const LIGHT = {
  ink: [242, 246, 251] as RGB,
  text: [13, 20, 32] as RGB,
  textSoft: [13, 20, 32, 0.74] as RGBA,
  surface: [255, 255, 255, 0.5] as RGBA,
  glassBorder: [255, 255, 255, 0.72] as RGBA,
  glassHi: [255, 255, 255, 0.9] as RGBA,
  line: [13, 20, 32, 0.13] as RGBA,
  accent: [217, 46, 25] as RGB,
};

const DARK = {
  ink: [5, 8, 16] as RGB,
  text: [240, 245, 255] as RGB,
  textSoft: [222, 232, 255, 0.76] as RGBA,
  surface: [16, 22, 40, 0.46] as RGBA,
  glassBorder: [255, 255, 255, 0.16] as RGBA,
  glassHi: [255, 255, 255, 0.26] as RGBA,
  line: [255, 255, 255, 0.14] as RGBA,
  accent: [255, 133, 43] as RGB,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * The readability wash runs on its own, wider-spaced daylight/night poles.
 *
 * `--env-ink` and `--env-text` are both plain lerps of the same `tone`, so
 * around mid-journey they cross: for a stretch of the scroll the ink, the text
 * and the sky are all the same mid-grey, and secondary copy over a sunlit limb
 * simply disappears. The wash therefore does not lerp between those two ends —
 * it is pushed to a near-white / near-black pair either side of a narrow band
 * at `tone = 0.5`, so whatever the type is doing, its backdrop is an extreme.
 */
const VEIL_LIGHT: RGB = [248, 250, 253];
const VEIL_DARK: RGB = [6, 9, 17];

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

  // "Tone" is how dark the rendered page actually reads. The raw darkness
  // scalar is still low at sunset, when the sky is a bright peach wash, so
  // type and accents ride a steeper curve instead: dark text stays dark through
  // golden hour and sunset, and only inverts once the sky itself has gone
  // (blue hour onward). Without this, secondary text lands mid-grey on a warm
  // mid-tone glass at exactly the point the journey is most cinematic, and
  // contrast falls below WCAG AA.
  const tone = smoothstep(0.3, 0.72, darkness);
  // Type and the wash both ride far narrower bands than the rest of the
  // palette. Lerping them across the whole journey parks them at the same
  // mid-grey as the sky for a long stretch of scroll, which is exactly where
  // secondary copy vanishes over a sunlit limb. A crisp flip keeps the type
  // near-black or near-white; the wash flips the other way at very nearly a
  // step, so its backdrop is an extreme for as long as the type is anywhere
  // near the middle.
  const toneType = smoothstep(0.46, 0.56, tone);
  const toneVeil = smoothstep(0.49, 0.51, tone);

  const text = mixRGB(LIGHT.text, DARK.text, toneType);
  const ink = mixRGB(LIGHT.ink, DARK.ink, tone);
  const veil = mixRGB(VEIL_LIGHT, VEIL_DARK, toneVeil);
  const textSoft = mixRGBA(LIGHT.textSoft, DARK.textSoft, toneType);
  const surface = mixRGBA(LIGHT.surface, DARK.surface, darkness);
  const glassBorder = mixRGBA(LIGHT.glassBorder, DARK.glassBorder, darkness);
  const glassHi = mixRGBA(LIGHT.glassHi, DARK.glassHi, darkness);
  const line = mixRGBA(LIGHT.line, DARK.line, tone);
  const accent = mixRGB(LIGHT.accent, DARK.accent, tone);

  return {
    label: b.label,
    vars: {
      "--env-glow-inner": rgb(inner),
      "--env-glow-mid": rgb(mid),
      "--env-glow-outer": rgb(edge),
      "--env-focus": `${focus.toFixed(1)}%`,
      "--env-ink": rgb(ink),
      "--env-veil": rgb(veil),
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

/* --------------------------------------------------------------------------
   Planet lighting
   --------------------------------------------------------------------------
   The interface timeline above and the planet's own lighting are sampled from
   the same scroll progress, so the glass, the sky and the Earth can never
   disagree about what time of day it is.
   -------------------------------------------------------------------------- */

type EarthKey = {
  p: number;
  /** Fraction of one solar revolution around the planet. 0 = fully lit from the
   *  viewer's side, 0.5 = fully dark, 1 = lit again (the sunrise). */
  sweep: number;
  warm: number;
  night: number;
  stars: number;
  atmo: RGB;
  rim: number;
};

const EARTH_KEYS: EarthKey[] = [
  { p: 0.0, sweep: 0.0, warm: 0.0, night: 0.0, stars: 0.0, atmo: [77, 142, 222], rim: 1.0 },
  { p: 0.15, sweep: 0.06, warm: 0.55, night: 0.0, stars: 0.0, atmo: [104, 150, 224], rim: 1.0 },
  { p: 0.3, sweep: 0.17, warm: 0.95, night: 0.15, stars: 0.0, atmo: [156, 130, 208], rim: 1.15 },
  { p: 0.45, sweep: 0.31, warm: 0.26, night: 0.65, stars: 0.35, atmo: [92, 88, 176], rim: 0.95 },
  { p: 0.6, sweep: 0.45, warm: 0.05, night: 1.0, stars: 0.85, atmo: [48, 60, 126], rim: 0.75 },
  { p: 0.8, sweep: 0.5, warm: 0.0, night: 1.0, stars: 1.0, atmo: [34, 44, 102], rim: 0.65 },
  { p: 0.88, sweep: 0.515, warm: 0.16, night: 1.0, stars: 1.0, atmo: [66, 50, 96], rim: 0.65 },
  { p: 0.95, sweep: 0.53, warm: 0.24, night: 0.92, stars: 0.88, atmo: [104, 64, 88], rim: 0.8 },
  { p: 1.0, sweep: 1.0, warm: 1.0, night: 0.0, stars: 0.22, atmo: [190, 126, 108], rim: 1.3 },
];

export type EarthState = {
  /** Fraction of one solar revolution: 0 fully lit → 0.5 fully dark → 1 lit. */
  sweep: number;
  /** Warmth of the sunlight, 0..1. */
  warm: number;
  /** Strength of the night side and its city lights, 0..1. */
  night: number;
  /** Star-field opacity, 0..1. */
  stars: number;
  /** Atmospheric limb colour (0..255 sRGB). */
  atmo: RGB;
  /** Atmospheric limb intensity multiplier. */
  rim: number;
};

/** Sample the planet's lighting for a scroll progress. Continuous and reversible. */
export function sampleEarth(progress: number): EarthState {
  const p = clamp01(progress);

  let i = 0;
  for (let k = 0; k < EARTH_KEYS.length - 1; k++) {
    if (p >= EARTH_KEYS[k].p && p <= EARTH_KEYS[k + 1].p) {
      i = k;
      break;
    }
    if (p > EARTH_KEYS[EARTH_KEYS.length - 1].p) i = EARTH_KEYS.length - 2;
  }

  const a = EARTH_KEYS[i];
  const b = EARTH_KEYS[i + 1];
  const span = Math.max(1e-6, b.p - a.p);
  const t = clamp01((p - a.p) / span);

  return {
    sweep: lerp(a.sweep, b.sweep, t),
    warm: lerp(a.warm, b.warm, t),
    night: lerp(a.night, b.night, t),
    stars: lerp(a.stars, b.stars, t),
    atmo: mixRGB(a.atmo, b.atmo, t),
    rim: lerp(a.rim, b.rim, t),
  };
}
