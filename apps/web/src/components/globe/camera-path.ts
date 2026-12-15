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
  { r: 4.0, theta: -0.62, phi: 1.44, fov: 34, panX: 0.62, panY: -0.72 }, // 01 Hero
  { r: 5.2, theta: -0.3, phi: 1.36, fov: 34, panX: 0.74, panY: -0.5 }, // 02 Trust stats
  { r: 5.0, theta: 0.12, phi: 1.28, fov: 34, panX: 0.92, panY: 0.06 }, // 03 Ecosystem
  { r: 5.2, theta: 0.62, phi: 1.42, fov: 34, panX: -0.96, panY: -0.18 }, // 04 Programs
  { r: 5.6, theta: 1.05, phi: 1.16, fov: 35, panX: -1.12, panY: 0.08 }, // 05 Journey
  { r: 4.8, theta: 1.44, phi: 1.4, fov: 34, panX: 0.94, panY: -0.48 }, // 06 Fireblaze Learn
  { r: 5.4, theta: 1.88, phi: 1.24, fov: 34, panX: -1.02, panY: 0.16 }, // 07 Placements
  { r: 5.2, theta: 2.28, phi: 1.46, fov: 34, panX: 0.86, panY: -0.14 }, // 08 CampusX
  { r: 5.0, theta: 2.66, phi: 1.3, fov: 34, panX: -0.88, panY: -0.52 }, // 09 Events
  { r: 5.6, theta: 3.04, phi: 1.48, fov: 34, panX: 0.9, panY: 0.06 }, // 10 Partners
  { r: 5.0, theta: 3.44, phi: 1.2, fov: 35, panX: -0.92, panY: -0.34 }, // 11 Self-Paced
  { r: 5.2, theta: 3.88, phi: 1.38, fov: 34, panX: 1.16, panY: -0.1 }, // 12 Stories
  { r: 4.4, theta: 4.28, phi: 1.46, fov: 34, panX: -1.06, panY: -0.44 }, // 13 FAQ
  { r: 4.6, theta: 4.66, phi: 1.56, fov: 36, panX: 0.0, panY: -1.0 }, // 14 Final CTA / sunrise
];

/** Smoothstep in the 0..1 domain, used for station-to-station easing. */
export const smooth01 = (t: number) => t * t * (3 - 2 * t);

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
