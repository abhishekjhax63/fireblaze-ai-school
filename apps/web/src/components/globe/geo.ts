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

