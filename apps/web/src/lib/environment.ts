/**
 * The environment timeline.
 *
 * One continuous journey that follows the planet's own orbit: bright cream
 * daylight, a warm afternoon, a golden horizon, a sunset, a blue hour, deep
 * space at midnight, and a sunrise that closes the page. Each keyframe declares
 * the sky gradient (three stops + a focus height) and how "dark" the
 * environment has become, which is what the design tokens are interpolated
 * from.
 *
 * The ends of the journey stay in Fireblaze's cream/orange brand family, so the
 * page opens and closes warm; the middle crosses into real space, which is what
 * lets the night side of the planet — its city lights and its blue scattering
 * limb — actually be seen against a dark sky instead of a bright one.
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
 * The seven scroll bands the whole experience is choreographed against. Each
 * boundary below is a keyframe, so a band is the span between two keyframes and
 * every transition is a continuous interpolation, never a cut.
 *
 *   00–14%  arrival     14–26%  orbit      26–38%  continental flyover
 *   38–52%  golden      52–66%  sunset     66–80%  blue hour
 *   80–92%  midnight    92–100% sunrise
 */
export const BANDS = [
  { id: "arrival", label: "Arrival", from: 0.0 },
  { id: "orbit", label: "Orbit", from: 0.14 },
  { id: "flyover", label: "Continental flyover", from: 0.26 },
  { id: "golden", label: "Golden horizon", from: 0.38 },
  { id: "sunset", label: "Sunset", from: 0.52 },
  { id: "blue-hour", label: "Blue hour", from: 0.66 },
  { id: "midnight", label: "Midnight", from: 0.8 },
  { id: "sunrise", label: "Sunrise", from: 0.92 },
] as const;

export type BandId = (typeof BANDS)[number]["id"];

/** The band a given scroll progress falls inside. */
export function bandAt(progress: number) {
  const p = clamp01(progress);
  let i = 0;
  for (let k = 0; k < BANDS.length; k++) if (p >= BANDS[k].from) i = k;
  return BANDS[i];
}

/**
 * The journey. Cream daylight → golden horizon → sunset → blue hour → deep
 * space → sunrise. The page opens and closes warm so the brand bookends the
 * orbital sequence.
 */
export const STAGES: Stage[] = [
  { p: 0.0, label: "Arrival", focus: 8, inner: [255, 250, 240], mid: [255, 231, 205], edge: [246, 196, 158], darkness: 0.0, warmth: 0.22 },
  { p: 0.14, label: "Orbit", focus: 14, inner: [255, 245, 230], mid: [255, 218, 178], edge: [242, 174, 128], darkness: 0.07, warmth: 0.42 },
  { p: 0.26, label: "Continental flyover", focus: 20, inner: [255, 238, 210], mid: [255, 203, 148], edge: [232, 148, 92], darkness: 0.16, warmth: 0.62 },
  { p: 0.38, label: "Golden horizon", focus: 30, inner: [255, 226, 180], mid: [255, 174, 100], edge: [206, 106, 44], darkness: 0.32, warmth: 0.84 },
  { p: 0.52, label: "Sunset", focus: 42, inner: [255, 158, 98], mid: [214, 78, 38], edge: [124, 28, 20], darkness: 0.52, warmth: 1.0 },
  { p: 0.66, label: "Blue hour", focus: 56, inner: [70, 100, 164], mid: [26, 44, 94], edge: [8, 14, 38], darkness: 0.74, warmth: 0.42 },
  { p: 0.8, label: "Midnight", focus: 66, inner: [22, 36, 72], mid: [8, 13, 32], edge: [1, 3, 10], darkness: 0.92, warmth: 0.16 },
  { p: 0.92, label: "Sunrise", focus: 74, inner: [255, 176, 116], mid: [118, 62, 62], edge: [12, 14, 32], darkness: 0.58, warmth: 0.86 },
  { p: 1.0, label: "Dawn horizon", focus: 82, inner: [255, 198, 140], mid: [170, 72, 44], edge: [24, 12, 20], darkness: 0.44, warmth: 0.94 },
];

/** Interface tokens at full daylight and in deep space; everything between is a lerp. */
const LIGHT = {
  ink: [255, 248, 239] as RGB,
  text: [17, 17, 17] as RGB,
  textSoft: [85, 66, 56, 0.82] as RGBA,
  // The surface sits a touch under full opacity: enough body that a panel is
  // always readable over the planet's limb, still translucent enough that the
  // environment shows through it.
  surface: [255, 248, 232, 0.84] as RGBA,
  glassBorder: [255, 255, 255, 0.9] as RGBA,
  glassHi: [255, 255, 255, 0.96] as RGBA,
  line: [17, 17, 17, 0.1] as RGBA,
  accent: [255, 87, 34] as RGB,
};

const DARK = {
  ink: [9, 13, 26] as RGB,
  text: [241, 245, 255] as RGB,
  textSoft: [204, 218, 240, 0.84] as RGBA,
  surface: [18, 27, 50, 0.78] as RGBA,
  glassBorder: [255, 255, 255, 0.26] as RGBA,
  glassHi: [255, 255, 255, 0.36] as RGBA,
  line: [255, 255, 255, 0.16] as RGBA,
  accent: [255, 133, 43] as RGB,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * The readability wash runs on its own, narrower daylight/space poles.
 *
 * `--env-ink` and `--env-text` are both plain lerps of the same `tone`, so
 * around mid-journey they cross: for a stretch of the scroll the ink, the text
 * and the sky are all the same mid-tone, and secondary copy over a sunlit limb
 * simply disappears. The wash therefore does not lerp between those two ends —
 * it is pushed to a near-white cream / near-black pair either side of a narrow
 * band at `tone = 0.5`, so whatever the type is doing, its backdrop is an
 * extreme.
 *
 * The light end stays in the cream brand family; the dark end settles to deep
 * space rather than warm ember, so midnight reads as the real night side of the
 * planet — a dark navy sky with the city lights and the star field in it —
 * instead of a brown wash over the glass.
 */
const VEIL_LIGHT: RGB = [255, 249, 241];
const VEIL_DARK: RGB = [10, 15, 32];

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
  // The glass body rides the same crisp flip as the type, deliberately. Lerping
  // it across the whole journey instead leaves every panel at a mid grey
  // exactly through sunset — the one stretch where the interface reads muddy
  // rather than art-directed — and it also decouples the surface from the copy
  // sitting on it. Sharing the type's band keeps the two locked together:
  // warm ivory glass under near-black copy, then deep charcoal night glass
  // under near-white copy, with the swap happening in one short, coordinated
  // moment as the sun goes down.
  const surface = mixRGBA(LIGHT.surface, DARK.surface, toneType);
  const glassBorder = mixRGBA(LIGHT.glassBorder, DARK.glassBorder, toneType);
  const glassHi = mixRGBA(LIGHT.glassHi, DARK.glassHi, toneType);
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

   The planet is real orbital photography: one sun vector, a physically smooth
   terminator, city lights on the night side and a blue scattering limb.
   `sweep` therefore does real work — it rotates the sun around the planet so the
   visible face genuinely travels from full daylight, through a sunset, into a
   true night side, and back out into sunrise; it is a lighting calculation, not
   a change in the planet's opacity. `stars` is the exposure of the sky: it
   climbs as the environment darkens, so the star field appears exactly when a
   real camera would begin to see it.
   -------------------------------------------------------------------------- */

type EarthKey = {
  p: number;
  /** Fraction of one solar revolution around the planet: 0 = fully lit from the
   *  viewer's side, 0.5 = the terminator on the visible limb, 1 = fully dark. */
  sweep: number;
  /** Warmth of the sunlight, 0..1 — neutral at noon, amber through the
   *  terminator. */
  warm: number;
  /** City-light emission strength on the night side, 0..1. */
  night: number;
  /** Star-field opacity, 0..1. */
  stars: number;
  /** Atmospheric limb colour (0..255 sRGB). */
  atmo: RGB;
  /** Atmospheric limb intensity multiplier. */
  rim: number;
  /**
   * How eager the sun is to enter the frame, 0..1. The lens flare itself is
   * gated by real geometry — the sun has to actually be inside the frustum —
   * but this decides whether the scene is *composed* to look toward it.
   */
  flare: number;
};

/**
 * One key per scene, so the planet's lighting and the camera's eight-scene
 * journey can never disagree about what time of day it is. The values are
 * deliberately physical: `sweep` is a real rotation of the solar direction, so
 * the terminator is a lighting result rather than a fade, and the lit fraction
 * of the visible disc falls out of the geometry.
 */
const EARTH_KEYS: EarthKey[] = [
  // Arrival — noon over the visible face.
  { p: 0, sweep: 0.0, warm: 0.18, night: 0.0, stars: 0.0, atmo: [126, 176, 255], rim: 0.9, flare: 0.0 },
  // Orbital movement — the sun slides toward the limb.
  { p: 1 / 7, sweep: 0.05, warm: 0.32, night: 0.1, stars: 0.0, atmo: [120, 172, 255], rim: 0.95, flare: 0.15 },
  // Continental flyover — late afternoon over the geography.
  { p: 2 / 7, sweep: 0.11, warm: 0.46, night: 0.26, stars: 0.02, atmo: [118, 170, 255], rim: 1.0, flare: 0.25 },
  // Golden horizon — low sun, warm rim, the terminator coming into frame.
  { p: 3 / 7, sweep: 0.22, warm: 0.8, night: 0.5, stars: 0.06, atmo: [128, 172, 250], rim: 1.06, flare: 0.6 },
  // Sunset — the terminator across the disc, strongest warm scattering.
  { p: 4 / 7, sweep: 0.42, warm: 1.0, night: 0.85, stars: 0.34, atmo: [154, 176, 240], rim: 1.12, flare: 1.0 },
  // Blue hour — a thin lit crescent, deep blue limb, city lights coming up.
  { p: 5 / 7, sweep: 0.62, warm: 0.44, night: 1.0, stars: 0.8, atmo: [96, 130, 220], rim: 0.96, flare: 0.3 },
  // Midnight — the night side; cities and stars, a faint blue edge.
  { p: 6 / 7, sweep: 0.84, warm: 0.16, night: 1.0, stars: 1.0, atmo: [70, 100, 200], rim: 0.82, flare: 0.0 },
  // Sunrise — the sun re-emerging from behind the planet, backlit limb.
  { p: 1.0, sweep: 0.795, warm: 0.95, night: 0.88, stars: 0.5, atmo: [138, 176, 246], rim: 1.18, flare: 1.0 },
];

export type EarthState = {
  /** Fraction of one solar revolution: 0 fully lit → 0.5 terminator on the limb. */
  sweep: number;
  /** Warmth of the sunlight, 0..1. */
  warm: number;
  /** City-light emission on the night side, 0..1. */
  night: number;
  /** Star-field opacity, 0..1. */
  stars: number;
  /** Atmospheric limb colour (0..255 sRGB). */
  atmo: RGB;
  /** Atmospheric limb intensity multiplier. */
  rim: number;
  /** How much the scene is composed toward the sun, 0..1. */
  flare: number;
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
    flare: lerp(a.flare, b.flare, t),
  };
}
