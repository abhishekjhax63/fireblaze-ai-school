/**
 * The warm environment timeline.
 *
 * One continuous journey through Fireblaze's own brand family — bright cream
 * and peach daylight, a warm afternoon, a rich golden-orange sunset, and a deep
 * ember evening. Each keyframe declares the sky gradient (three stops + a focus
 * height) and how "dark" the environment has become, which is what the design
 * tokens are interpolated from.
 *
 * The whole timeline stays inside cream → peach → orange → ember. There is no
 * blue NASA sky and no black space band: the brief is explicit that the site
 * must never leave the orange brand family.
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
  /** 0 = bright cream interface, 1 = deep ember interface. */
  darkness: number;
  /** 0 = neutral cream glass, 1 = saturated orange glass. */
  warmth: number;
};

/**
 * The six scroll bands the whole experience is choreographed against. Each
 * boundary below is a keyframe, so a band is the span between two keyframes and
 * every transition is a continuous interpolation, never a cut.
 *
 *   00–20%  daylight      20–42%  afternoon      42–64%  golden hour
 *   64–84%  sunset        84–100% ember
 */
export const BANDS = [
  { id: "daylight", label: "Daylight", from: 0.0 },
  { id: "afternoon", label: "Afternoon", from: 0.2 },
  { id: "golden", label: "Golden hour", from: 0.42 },
  { id: "sunset", label: "Sunset", from: 0.64 },
  { id: "ember", label: "Ember", from: 0.84 },
  { id: "deep-ember", label: "Deep ember", from: 1.0 },
] as const;

export type BandId = (typeof BANDS)[number]["id"];

/** The band a given scroll progress falls inside. */
export function bandAt(progress: number) {
  const p = clamp01(progress);
  let i = 0;
  for (let k = 0; k < BANDS.length; k++) if (p >= BANDS[k].from) i = k;
  return BANDS[i];
}

/** The journey. Bright cream daylight → warm afternoon → golden sunset → deep ember. */
export const STAGES: Stage[] = [
  { p: 0.0, label: "Daylight", focus: 6, inner: [255, 252, 245], mid: [255, 238, 218], edge: [255, 209, 172], darkness: 0, warmth: 0.2 },
  { p: 0.2, label: "Afternoon", focus: 12, inner: [255, 247, 234], mid: [255, 220, 182], edge: [255, 176, 131], darkness: 0.08, warmth: 0.5 },
  { p: 0.42, label: "Golden hour", focus: 22, inner: [255, 236, 206], mid: [255, 190, 132], edge: [255, 140, 60], darkness: 0.22, warmth: 0.82 },
  { p: 0.64, label: "Sunset", focus: 34, inner: [255, 201, 155], mid: [255, 132, 55], edge: [214, 62, 26], darkness: 0.42, warmth: 1.0 },
  { p: 0.84, label: "Ember", focus: 46, inner: [246, 147, 92], mid: [198, 72, 38], edge: [132, 38, 24], darkness: 0.58, warmth: 0.86 },
  { p: 1.0, label: "Deep ember", focus: 62, inner: [255, 158, 104], mid: [176, 58, 32], edge: [86, 24, 18], darkness: 0.68, warmth: 0.92 },
];

/** Interface tokens at full daylight and at the deep-ember end; everything between is a lerp. */
const LIGHT = {
  ink: [255, 248, 239] as RGB,
  text: [17, 17, 17] as RGB,
  textSoft: [85, 66, 56, 0.82] as RGBA,
  surface: [255, 248, 232, 0.62] as RGBA,
  glassBorder: [255, 255, 255, 0.9] as RGBA,
  glassHi: [255, 255, 255, 0.96] as RGBA,
  line: [17, 17, 17, 0.1] as RGBA,
  accent: [255, 87, 34] as RGB,
};

const DARK = {
  ink: [46, 17, 12] as RGB,
  text: [255, 244, 236] as RGB,
  textSoft: [255, 224, 206, 0.82] as RGBA,
  surface: [72, 28, 18, 0.5] as RGBA,
  glassBorder: [255, 255, 255, 0.24] as RGBA,
  glassHi: [255, 255, 255, 0.34] as RGBA,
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
 * The readability wash runs on its own, narrower daylight/ember poles.
 *
 * `--env-ink` and `--env-text` are both plain lerps of the same `tone`, so
 * around mid-journey they cross: for a stretch of the scroll the ink, the text
 * and the sky are all the same mid-tone, and secondary copy over a sunlit limb
 * simply disappears. The wash therefore does not lerp between those two ends —
 * it is pushed to a near-white cream / near-black ember pair either side of a
 * narrow band at `tone = 0.5`, so whatever the type is doing, its backdrop is
 * an extreme. Both extremes stay warm, so the wash never fights the palette.
 */
const VEIL_LIGHT: RGB = [255, 249, 241];
const VEIL_DARK: RGB = [38, 13, 9];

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

const rgb = (c: RGB) => `rgb(${c.map((v) => Math.round(v)).join(" ")})`;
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

  // "Tone" is how dark the rendered page actually reads. Type and accents ride
  // a steeper curve than the raw darkness so that dark text stays dark through
  // golden hour and sunset — the brightest, warmest stretch — and only inverts
  // once the environment has genuinely gone deep ember.
  const tone = smoothstep(0.34, 0.72, darkness);
  // Type and the wash both ride far narrower bands than the rest of the
  // palette. Lerping them across the whole journey parks them at the same
  // mid-tone as the sky for a long stretch of scroll, which is exactly where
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

   The planet is a stylised orange-and-ivory globe, not orbital photography, so
   "night" here only ever means a gentle dimming of the far limb — never a true
   dark side and never a star field.
   -------------------------------------------------------------------------- */

type EarthKey = {
  p: number;
  /** Fraction of one solar revolution around the planet. 0 = fully lit from the
   *  viewer's side, 0.5 = mostly shaded, 1 = lit again. */
  sweep: number;
  /** Warmth of the sunlight, 0..1. */
  warm: number;
  /** Depth of the shaded limb, 0..1. */
  night: number;
  /** Star-field opacity — kept at zero: the palette never leaves the brand. */
  stars: number;
  /** Atmospheric limb colour (0..255 sRGB). */
  atmo: RGB;
  /** Atmospheric limb intensity multiplier. */
  rim: number;
};

const EARTH_KEYS: EarthKey[] = [
  { p: 0.0, sweep: 0.0, warm: 0.3, night: 0.0, stars: 0.0, atmo: [255, 170, 104], rim: 1.0 },
  { p: 0.25, sweep: 0.05, warm: 0.55, night: 0.0, stars: 0.0, atmo: [255, 152, 92], rim: 1.0 },
  { p: 0.5, sweep: 0.11, warm: 0.82, night: 0.05, stars: 0.0, atmo: [255, 128, 68], rim: 1.05 },
  { p: 0.75, sweep: 0.18, warm: 1.0, night: 0.12, stars: 0.0, atmo: [240, 100, 56], rim: 1.0 },
  { p: 1.0, sweep: 0.26, warm: 1.0, night: 0.2, stars: 0.0, atmo: [228, 84, 50], rim: 1.12 },
];

export type EarthState = {
  /** Fraction of one solar revolution: 0 fully lit → 0.5 mostly shaded → 1 lit. */
  sweep: number;
  /** Warmth of the sunlight, 0..1. */
  warm: number;
  /** Depth of the shaded limb, 0..1. */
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
