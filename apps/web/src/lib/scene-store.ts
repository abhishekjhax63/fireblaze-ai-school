/**
 * Scene store.
 *
 * Two layers on purpose:
 *
 *  • Mutable objects (`scroll`, `pointer`) are read inside useFrame and
 *    scroll handlers. They never trigger React renders, so updating them 60x a
 *    second is free.
 *
 *  • The reactive store carries only values that change rarely (active section,
 *    environment phase, device quality). Those are safe to subscribe to.
 */

/**
 * The five adaptive graphics tiers.
 *
 * Chosen from measured device capability rather than screen width alone, so a
 * small phone with a modern GPU is not punished and a large display on an
 * integrated chip is not over-driven. `fallback` is not produced by
 * `detectQuality` — it is the tier the site behaves as when WebGL is
 * unavailable and the static planet is drawn instead.
 */
export type Quality = "ultra" | "high" | "balanced" | "lightweight" | "fallback";

/** Capability ranking: 0 = weakest, 4 = high-end desktop GPU. */
export const QUALITY_RANK: Record<Quality, number> = {
  fallback: 0,
  lightweight: 1,
  balanced: 2,
  high: 3,
  ultra: 4,
};

/** Ask "at least this good?" instead of matching tier names everywhere. */
export const qualityRank = (q: Quality) => QUALITY_RANK[q];

/* ------------------------------------------------ mutable, per-frame values */
export const scroll = {
  /** 0..1 progress through the whole document. */
  progress: 0,
  /** Smoothed scroll velocity, normalized around -1..1. */
  velocity: 0,
  /** Raw pixel scroll offset. */
  y: 0,
  /**
   * Measured document spans of every [data-section], in order. The camera
   * choreography reads these so a station is anchored to the section it was
   * designed for — not to a guess based on global scroll percentage. Without
   * them the planet drifts out of frame on tall sections and lands behind the
   * text on short ones.
   */
  spans: [] as { top: number; height: number }[],
};

export const pointer = {
  /** -1..1 normalized pointer position. */
  x: 0,
  y: 0,
  /**
   * Smoothed pointer travel speed, 0..1. Written by the scroll engine and read
   * by the globe, which uses it as the energy for the reflection travelling
   * around the planet's limb. Decays back to rest when the pointer stops, so
   * the reflection settles on its own.
   */
  speed: 0,
};

/**
 * Brand transformation of the planet, 0..1.
 *
 * Written each frame by the globe and read by anything that must appear with
 * the branded surface (the geographical connection network). It is derived from
 * the measured section positions rather than global scroll percentage, so the
 * recolour is anchored to the About and Programs sections it was composed for.
 */
export const brand = { value: 0 };

/* --------------------------------------------------- reactive, low-frequency */
export type ReactiveState = {
  /** Active section index (0-based, in DOM order). */
  section: number;
  /** Number of tracked sections. */
  total: number;
  /** Cinematic environment phase, 0..4. */
  phase: number;
  /** True when the user prefers reduced motion. */
  reduced: boolean;
  /** Device capability tier — drives texture resolution + shader cost. */
  quality: Quality;
  /** True once the intro sequence has finished or been skipped. */
  ignited: boolean;
};

let state: ReactiveState = {
  section: 0,
  total: 1,
  phase: 0,
  reduced: false,
  quality: "high",
  ignited: false,
};

const listeners = new Set<() => void>();

export const sceneStore = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  set(patch: Partial<ReactiveState>) {
    let changed = false;
    for (const k of Object.keys(patch) as (keyof ReactiveState)[]) {
      if (state[k] !== patch[k]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  /** Server snapshot for useSyncExternalStore. */
  server: () => state,
};

/* --------------------------------------------------------------- WebGL probe */
let webglSupport: boolean | null = null;

/**
 * Whether this browser can actually build a WebGL context.
 *
 * Asking for a context is the only reliable test — feature-detecting
 * `window.WebGLRenderingContext` reports true on machines where the request
 * still fails (hardware acceleration off, GPU blocklisted, VMs and headless
 * browsers). Probed once and cached; the probe context is explicitly released
 * so it never counts against the browser's context limit.
 */
export function supportsWebGL(): boolean {
  if (webglSupport !== null) return webglSupport;
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ||
      canvas.getContext("webgl")) as WebGLRenderingContext | null;
    webglSupport = !!gl && typeof gl.getParameter === "function";
    if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

/**
 * True on touch-first devices.
 *
 * `(pointer: coarse)` describes the *primary* pointing device, so a phone or
 * tablet answers true even in landscape, while a desktop with a touchscreen
 * answers false. Read on mount rather than per frame — a media query probe in
 * a render loop is itself a cost.
 */
export function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Pick a graphics tier from a capability score, not from screen size.
 *
 * Logical cores, reported device memory, pixel density and pointer type are
 * summed into one score, so a phone with a strong GPU lands on `balanced`
 * (a real tier, not a crippled one) while a large laptop with an integrated
 * chip is not mistaken for a workstation.
 */
export function detectQuality(): Quality {
  if (typeof window === "undefined") return "high";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const w = window.innerWidth;
  const dpr = window.devicePixelRatio || 1;
  const mem =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;

  let score = 0;
  if (cores >= 8) score += 2;
  else if (cores >= 5) score += 1;
  else if (cores <= 3) score -= 1;

  if (mem >= 8) score += 2;
  else if (mem >= 4) score += 1;
  else if (mem <= 2) score -= 1;

  if (!coarse && cores >= 10) score += 1;
  if (dpr >= 2 && w >= 1280) score += 1;
  if (w <= 860) score -= 1;
  if (coarse) score -= 1;

  if (score >= 5) return "ultra";
  if (score >= 3) return "high";
  if (score >= 1) return "balanced";
  return "lightweight";
}

/**
 * The runtime performance governor.
 *
 * A frame-rate monitor writes into this when sustained frame times slip, and
 * the decorative layers read it to shed cost without unmounting anything or
 * reloading a texture. It only ever degrades — never upgrades back — so the
 * experience cannot oscillate between two levels.
 */
export const perf = {
  /** Rolling average frame rate, in frames per second. */
  fps: 60,
  /** True once the monitor has decided the device is struggling. */
  degraded: false,
};
