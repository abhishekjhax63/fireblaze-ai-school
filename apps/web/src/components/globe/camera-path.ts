/**
 * The cinematic orbital journey.
 *
 * Eight named scenes, each a complete camera composition — where the planet
 * sits in the frame, how far away it is, and what lens is on it. The fourteen
 * landing-page sections are then distributed across those eight scenes, so the
 * document reads as one continuous flight: arrival in orbit, a slow orbit, a
 * continental flyover, the golden horizon, sunset, blue hour, midnight, and a
 * sunrise that closes the page.
 *
 * Every scene also declares *where the planet is allowed to be*, which is the
 * rule that keeps the composition readable: the planet is aimed into the gutter
 * the copy leaves free and pulled back toward the horizon, so it is never a
 * large disc sitting behind type. Sections that should let the planet lead
 * (arrival, sunrise) bring it forward and low; card-dense sections push it far
 * back and half out of frame.
 *
 *   r     — distance from the Earth's centre (larger = smaller planet)
 *   theta — orbit angle around the polar axis
 *   phi   — polar angle from the top (PI/2 is the equator)
 *   fov   — lens field of view
 *   panX  — where the planet sits across the frame, in world units
 *   panY  — where the planet sits up the frame, in world units
 */
export type Scene = {
  id: string;
  name: string;
  r: number;
  theta: number;
  phi: number;
  fov: number;
  panX: number;
  panY: number;
};

export const SCENES: Scene[] = [
  // Arrival — bright realistic Earth from orbit, lower-right, copy owns the left.
  { id: "arrival", name: "Arrival", r: 2.55, theta: -0.5, phi: 1.5, fov: 40, panX: 1.28, panY: -0.92 },
  // Orbital movement — travelling around the planet, held in the right gutter.
  { id: "orbit", name: "Orbital movement", r: 3.9, theta: 0.12, phi: 1.42, fov: 38, panX: 1.74, panY: 0.06 },
  // Continental flyover — closer to the surface, into the left gutter so the cards lead.
  { id: "flyover", name: "Continental flyover", r: 3.3, theta: 0.86, phi: 1.34, fov: 40, panX: -1.72, panY: 0.16 },
  // Golden horizon — approaching the day/night boundary, receding to the right.
  { id: "golden", name: "Golden horizon", r: 4.7, theta: 1.55, phi: 1.26, fov: 38, panX: 1.78, panY: -0.3 },
  // Sunset — the warm atmospheric edge, low and half out of frame.
  { id: "sunset", name: "Sunset", r: 5.5, theta: 2.2, phi: 1.3, fov: 38, panX: -1.82, panY: -0.36 },
  // Blue hour — deep blue space, distant, far right.
  { id: "blue-hour", name: "Blue hour", r: 5.9, theta: 2.85, phi: 1.24, fov: 38, panX: 1.82, panY: 0.2 },
  // Midnight — the night side and its city lights, distant left.
  { id: "midnight", name: "Midnight", r: 5.7, theta: 3.5, phi: 1.2, fov: 38, panX: -1.86, panY: -0.4 },
  // Sunrise — the camera drops toward the curved horizon as the sun comes back.
  { id: "sunrise", name: "Sunrise", r: 3.05, theta: 4.45, phi: 1.62, fov: 42, panX: 0.14, panY: -1.18 },
];

/** Smoothstep in the 0..1 domain, used for scene-to-scene easing. */
export const smooth01 = (t: number) => t * t * (3 - 2 * t);

/**
 * Where a section sits on the eight-scene timeline.
 *
 * Normalised by the number of sections actually on the page rather than by a
 * hard-coded list, so a short interior page still travels the whole journey
 * instead of stalling in daylight after three sections.
 */
export function sceneAt(sectionIndex: number, total: number, local = 0) {
  const last = SCENES.length - 1;
  if (total < 2) return 0;
  const f = (sectionIndex + local) / (total - 1);
  return Math.min(last, Math.max(0, f * last));
}

/**
 * Adapt a scene to the actual viewport.
 *
 * `fov` on a perspective camera is vertical, so a wider viewport sees a wider
 * horizontal slice of the world: the same `panX` that parks the planet in the
 * right third of a 16:10 screen pulls it back toward the middle of an
 * ultrawide, and throws it off-frame on a phone. Scaling the pan with the
 * aspect keeps the planet in the same place in the *composition*.
 *
 * Portrait viewports additionally get a smaller, more distant planet — on a
 * 390px screen a 55%-of-height sphere is a wall behind the copy, not a
 * background element.
 */
export function frameStation(s: Scene, aspect: number) {
  const REF_ASPECT = 1.6;
  const aspectK = aspect / REF_ASPECT;
  const sizeK = aspect < 1 ? 1.55 : aspect < 1.3 ? 1.12 : 1;
  return {
    r: s.r * sizeK,
    // Horizontal pan grows with both the planet's distance and the aspect.
    panX: s.panX * sizeK * aspectK,
    // Vertical pan only tracks distance — the vertical framing is fixed by fov.
    panY: s.panY * sizeK,
    fov: s.fov,
  };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Where the viewport centre sits on the eight-scene timeline.
 *
 * Anchored to the measured sections rather than to global scroll percentage,
 * so a scene is pinned to the section it was composed for: station `i` holds
 * through the first half of its section, then eases into the next. The camera
 * and the planet's lighting both read this, which is what keeps the time of day
 * and the composition in agreement on every page.
 */
export function sceneFraction(
  spans: { top: number; height: number }[],
  centre: number,
) {
  if (spans.length < 2) return 0;
  const total = spans.length;
  let i = 0;
  for (let k = 0; k < total; k++) if (centre >= spans[k].top) i = k;
  i = Math.min(i, total - 1);
  const frac = clamp01((centre - spans[i].top) / Math.max(1, spans[i].height));
  return sceneAt(i, total, smooth01(clamp01((frac - 0.5) * 2)));
}

/**
 * Where the planet's brand transformation sits, 0..1.
 *
 * Anchored to the real sections, never to a global scroll percentage: the hero
 * is pure Blue Marble (0), the recolour begins the moment the hero leaves the
 * viewport, and it completes by the time the Programs section reaches the
 * viewport centre (1). Everything after that — and every interior page — holds
 * the branded orange-and-ivory surface. Because it is a plain function of the
 * measured positions it is perfectly smooth and fully reversible on scroll up.
 *
 *   hero        → 0.00
 *   leaving hero → begins
 *   about band  → ~0.5
 *   programs    → 1.00
 */
export function brandTransition(
  spans: { top: number; height: number }[],
  centre: number,
  progress: number,
) {
  if (spans.length >= 4) {
    // Section 0 is the hero; the recolour runs from leaving it (the top of
    // section 1) to reaching the Programs section (index 3 on the homepage).
    const start = spans[1].top;
    const end = spans[3].top;
    return smooth01(clamp01((centre - start) / Math.max(1, end - start)));
  }
  // Few sections (interior pages): ramp across the opening band of the scroll.
  return smooth01(clamp01((progress - 0.04) / 0.2));
}
