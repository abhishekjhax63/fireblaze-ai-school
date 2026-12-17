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

export type Quality = "high" | "low";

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
   * by the globe, which uses it as the energy for the liquid-glass reflection
   * travelling around the planet's limb. Decays back to rest when the pointer
   * stops, so the reflection settles on its own.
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

export function detectQuality(): Quality {
  if (typeof window === "undefined") return "high";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (small || coarse || mem <= 2 || cores <= 4) return "low";
  return "high";
}
