/**
 * Scroll-driven camera choreography.
 *
 * One station per landing-page section. The globe never unmounts: the camera
 * simply travels between these stations as the document scrolls, so the planet
 * is continuously present rather than fading in and out.
 *
 * `theta` orbits around the polar axis, `phi` is the polar angle from the top
 * (PI/2 is the equator), `r` is the distance from the globe centre.
 */
export type Station = {
  r: number;
  theta: number;
  phi: number;
  /** Vertical aim point — nudges the globe up or down inside the frame. */
  lookY: number;
  fov: number;
};

export const STATIONS: Station[] = [
  { r: 3.15, theta: -0.65, phi: 1.42, lookY: 0.12, fov: 38 }, // 01 Hero
  { r: 2.95, theta: -0.35, phi: 1.32, lookY: 0.05, fov: 38 }, // 02 Trust
  { r: 3.35, theta: 0.05, phi: 1.22, lookY: 0.0, fov: 40 }, // 03 Ecosystem
  { r: 3.0, theta: 0.55, phi: 1.45, lookY: 0.0, fov: 38 }, // 04 Programs
  { r: 2.6, theta: 0.95, phi: 1.12, lookY: -0.05, fov: 42 }, // 05 Journey
  { r: 3.2, theta: 1.35, phi: 1.4, lookY: 0.0, fov: 38 }, // 06 Fireblaze Learn
  { r: 2.8, theta: 1.8, phi: 1.25, lookY: 0.05, fov: 38 }, // 07 Placements
  { r: 3.1, theta: 2.2, phi: 1.48, lookY: 0.0, fov: 40 }, // 08 CampusX
  { r: 3.35, theta: 2.6, phi: 1.3, lookY: 0.0, fov: 38 }, // 09 Events
  { r: 2.9, theta: 3.0, phi: 1.5, lookY: 0.0, fov: 38 }, // 10 Partners
  { r: 3.05, theta: 3.4, phi: 1.18, lookY: 0.05, fov: 40 }, // 11 Self-Paced
  { r: 2.75, theta: 3.85, phi: 1.36, lookY: 0.0, fov: 38 }, // 12 Stories
  { r: 3.15, theta: 4.25, phi: 1.46, lookY: 0.0, fov: 38 }, // 13 FAQ
  { r: 2.45, theta: 4.65, phi: 1.55, lookY: 0.0, fov: 44 }, // 14 Final CTA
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
