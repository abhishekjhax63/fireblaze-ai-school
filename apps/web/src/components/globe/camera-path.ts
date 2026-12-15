/**
 * Scroll-driven camera choreography.
 *
 * One station per landing-page section. The Earth never unmounts: the camera
 * simply travels between these stations as the document scrolls, so the planet
 * is continuously present rather than fading in and out.
 *
 *   r     — distance from the Earth's centre (larger = smaller planet)
 *   theta — orbit angle around the polar axis
 *   phi   — polar angle from the top (PI/2 is the equator)
 *   fov   — lens field of view
 *   pan   — where the planet sits in the frame, in world units of the camera's
 *           own right/up axes. Positive x pushes the Earth right, positive y
 *           pushes it up. This is how the layout keeps the planet out of the
 *           text: it is aimed, never merely dimmed.
 *
 * The overriding rule for every station below is that the planet must not sit
 * as a large disc behind readable type. Each section gets a *composition*, not
 * the same centred sphere: the planet is pushed into a gutter — the side of the
 * frame the copy leaves free — and pulled back toward the horizon so it reads
 * as environment rather than subject. Sections that need the planet to lead
 * (the hero, the finale) bring it forward and low; sections that are dense with
 * cards recede it and half-remove it from the frame. The planet is never
 * perfectly still, because `Rig` adds a continuous slow orbit and a pointer
 * parallax on top of these presets.
 */
export type Station = {
  r: number;
  theta: number;
  phi: number;
  fov: number;
  panX: number;
  panY: number;
};

export const STATIONS: Station[] = [
  //  r      theta    phi    fov   panX    panY
  { r: 2.5, theta: -0.5, phi: 1.5, fov: 40, panX: 1.25, panY: -0.9 }, // 01 Hero — lower-right, hard against the corner so the headline owns the left
  { r: 4.2, theta: -0.12, phi: 1.42, fov: 38, panX: 1.72, panY: 0.06 }, // 02 TrustStats — right gutter, half out of frame behind the stat rail
  { r: 5.4, theta: 0.3, phi: 1.3, fov: 38, panX: -1.62, panY: 0.12 }, // 03 Ecosystem — pushed far back, a distant limb in the left gutter
  { r: 4.8, theta: 0.72, phi: 1.45, fov: 38, panX: -1.78, panY: 0.28 }, // 04 Programs — deep in the left gutter, the card deck leads
  { r: 5.6, theta: 1.16, phi: 1.24, fov: 38, panX: 1.76, panY: -0.32 }, // 05 Journey — recedes toward the right horizon
  { r: 6.0, theta: 1.5, phi: 1.4, fov: 38, panX: -1.9, panY: 0.22 }, // 06 Fireblaze Learn — distant environment; the 3D phones lead
  { r: 5.8, theta: 1.96, phi: 1.2, fov: 38, panX: -1.86, panY: -0.34 }, // 07 Placements — far into the background, lower-left
  { r: 3.6, theta: 2.34, phi: 1.38, fov: 38, panX: 1.52, panY: 0.18 }, // 08 CampusX — returns, larger, in the right gutter
  { r: 5.6, theta: 2.74, phi: 1.3, fov: 38, panX: -1.8, panY: 0.2 }, // 09 Events — smaller, well to the left
  { r: 5.8, theta: 3.1, phi: 1.45, fov: 38, panX: 1.8, panY: -0.26 }, // 10 Partners — distant, right
  { r: 6.0, theta: 3.5, phi: 1.22, fov: 38, panX: -1.86, panY: -0.42 }, // 11 Self-Paced — far, lower-left
  { r: 4.4, theta: 3.9, phi: 1.38, fov: 38, panX: 1.62, panY: -0.22 }, // 12 Stories — right, beside the photographic wall
  { r: 5.0, theta: 4.3, phi: 1.44, fov: 38, panX: -1.72, panY: 0.22 }, // 13 FAQ — its own column, far left, never behind the answers
  { r: 3.0, theta: 4.66, phi: 1.6, fov: 42, panX: 0.12, panY: -1.28 }, // 14 Final CTA — centred, the sunrise sinking below the horizon
];

/** Smoothstep in the 0..1 domain, used for station-to-station easing. */
export const smooth01 = (t: number) => t * t * (3 - 2 * t);

/**
 * Adapt a station to the actual viewport.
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
export function frameStation(s: Station, aspect: number) {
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

/**
 * Convert a station to a camera position. Kept as a pure function so the rig
 * stays a thin, readable frame loop.
 */
export function stationToPosition(s: Station, out: { x: number; y: number; z: number }) {
  const sp = Math.sin(s.phi);
  out.x = s.r * sp * Math.cos(s.theta);
  out.y = s.r * Math.cos(s.phi);
  out.z = s.r * sp * Math.sin(s.theta);
  return out;
}
