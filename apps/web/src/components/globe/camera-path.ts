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
  { r: 2.3, theta: -0.55, phi: 1.52, fov: 38, panX: 0.0, panY: -1.35 }, // 01 Hero — centred, rising from the bottom of the frame behind the stats panel
  { r: 2.9, theta: -0.20, phi: 1.42, fov: 38, panX: 0.74, panY: -0.20 }, // 02 About — enormous, hard to the right, right edge past the viewport
  { r: 3.0, theta: 0.25, phi: 1.34, fov: 38, panX: -0.80, panY: 0.10 }, // 03 Ecosystem — rotates and crosses to the left
  { r: 3.4, theta: 0.60, phi: 1.46, fov: 38, panX: -1.05, panY: 0.30 }, // 04 Programs — into the left gutter, cards occupy the right
  { r: 4.6, theta: 1.02, phi: 1.26, fov: 38, panX: 1.20, panY: -0.35 }, // 05 Journey — recedes toward the right horizon
  { r: 4.2, theta: 1.45, phi: 1.42, fov: 38, panX: 1.05, panY: 0.20 }, // 06 Fireblaze Learn — a supporting element on the right, phones lead
  { r: 5.0, theta: 1.88, phi: 1.22, fov: 38, panX: -1.30, panY: -0.30 }, // 07 Placements — far into the background, left
  { r: 3.0, theta: 2.30, phi: 1.40, fov: 38, panX: 1.10, panY: 0.10 }, // 08 CampusX — returns, larger, connections visible
  { r: 4.4, theta: 2.70, phi: 1.30, fov: 38, panX: -1.15, panY: 0.25 }, // 09 Events — smaller, well to the left
  { r: 4.6, theta: 3.05, phi: 1.46, fov: 38, panX: 1.25, panY: -0.20 }, // 10 Partners — distant, right
  { r: 5.2, theta: 3.44, phi: 1.20, fov: 38, panX: -1.30, panY: -0.35 }, // 11 Self-Paced — far, lower-left
  { r: 4.0, theta: 3.86, phi: 1.38, fov: 38, panX: 1.15, panY: -0.25 }, // 12 Stories — right
  { r: 5.4, theta: 4.26, phi: 1.44, fov: 38, panX: -1.35, panY: 0.15 }, // 13 FAQ — its own column, far left
  { r: 2.6, theta: 4.66, phi: 1.58, fov: 40, panX: 0.0, panY: -1.30 }, // 14 Final CTA — centred, sinking below the horizon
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
