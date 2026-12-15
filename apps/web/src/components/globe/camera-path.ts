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
  { r: 6.0, theta: -0.62, phi: 1.44, fov: 34, panX: 1.80, panY: -1.05 }, // 01 Hero — large, lower-right; left column stays clear
  { r: 6.6, theta: -0.28, phi: 1.40, fov: 34, panX: 2.00, panY: -0.90 }, // 02 Trust stats — right, above the horizon
  { r: 8.0, theta: 0.15, phi: 1.30, fov: 34, panX: 2.35, panY: 0.35 }, // 03 Ecosystem — recedes right
  { r: 10.5, theta: 0.60, phi: 1.42, fov: 34, panX: -3.15, panY: 0.55 }, // 04 Programs — distant, left gutter
  { r: 10.8, theta: 1.02, phi: 1.20, fov: 34, panX: -3.25, panY: -0.55 }, // 05 Journey — distant, lower-left
  { r: 10.5, theta: 1.45, phi: 1.40, fov: 34, panX: 3.15, panY: -0.70 }, // 06 Fireblaze Learn — distant, right
  { r: 10.0, theta: 1.88, phi: 1.26, fov: 34, panX: -3.00, panY: 0.45 }, // 07 Placements — left
  { r: 10.8, theta: 2.28, phi: 1.46, fov: 34, panX: 3.25, panY: -0.25 }, // 08 CampusX — distant, right
  { r: 9.4, theta: 2.66, phi: 1.32, fov: 34, panX: -2.80, panY: 0.40 }, // 09 Events — left
  { r: 9.0, theta: 3.04, phi: 1.48, fov: 34, panX: 2.70, panY: 0.35 }, // 10 Partners — right
  { r: 10.2, theta: 3.44, phi: 1.22, fov: 34, panX: -3.05, panY: -0.50 }, // 11 Self-Paced — lower-left
  { r: 9.0, theta: 3.88, phi: 1.38, fov: 34, panX: 2.70, panY: -0.40 }, // 12 Stories — right
  { r: 9.6, theta: 4.28, phi: 1.46, fov: 34, panX: -2.85, panY: -0.30 }, // 13 FAQ — its own column, left
  { r: 6.8, theta: 4.66, phi: 1.58, fov: 36, panX: 0.0, panY: -1.20 }, // 14 Final CTA — centred on the horizon for the sunrise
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
