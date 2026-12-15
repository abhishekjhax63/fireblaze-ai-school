import * as THREE from "three";

/**
 * Geography helpers for the Fireblaze globe.
 *
 * The sphere uses the standard equirectangular mapping, so a coordinate given
 * as latitude/longitude can be placed exactly on the surface — used for the
 * Nagpur HQ marker and the arcs drawn out to partner cities.
 */

export const GLOBE_RADIUS = 1;

export function latLonToVec3(lat: number, lon: number, radius = GLOBE_RADIUS) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/** Fireblaze head office — Mate Square, Nagpur, Maharashtra. */
export const HQ = { lat: 21.1458, lon: 79.0882, label: "Nagpur HQ" };

/** Cities the network reaches out to. Used for the connection arcs. */
export const NODES = [
  { lat: 19.076, lon: 72.8777, label: "Mumbai" },
  { lat: 18.5204, lon: 73.8567, label: "Pune" },
  { lat: 28.6139, lon: 77.209, label: "Delhi" },
  { lat: 12.9716, lon: 77.5946, label: "Bengaluru" },
  { lat: 17.385, lon: 78.4867, label: "Hyderabad" },
  { lat: 13.0827, lon: 80.2707, label: "Chennai" },
  { lat: 23.2599, lon: 77.4126, label: "Bhopal" },
  { lat: 26.9124, lon: 75.7873, label: "Jaipur" },
];

/** A gentle arc lifted off the surface between two points on the sphere. */
export function arcPoints(
  from: { lat: number; lon: number },
  to: { lat: number; lon: number },
  segments = 48,
) {
  const a = latLonToVec3(from.lat, from.lon);
  const b = latLonToVec3(to.lat, to.lon);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const lift = 0.18 + a.distanceTo(b) * 0.28;
  mid.normalize().multiplyScalar(GLOBE_RADIUS + lift);
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  return curve.getPoints(segments);
}
