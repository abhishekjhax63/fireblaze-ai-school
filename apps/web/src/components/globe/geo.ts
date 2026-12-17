import * as THREE from "three";

/**
 * The planet's radius in scene units.
 *
 * The Earth is a single sphere of this radius; every shell around it — the
 * cloud deck, the atmosphere limb — is expressed as a small scalar multiple of
 * it, so the whole planet scales from one number.
 */
export const GLOBE_RADIUS = 1;

const DEG2RAD = Math.PI / 180;
const _gcFrom = new THREE.Vector3();
const _gcTo = new THREE.Vector3();

/**
 * A true great-circle polyline between two real coordinates, returned as a flat
 * `Float32Array` of `(segments + 1) * 3` scene-space positions.
 *
 * The path is a genuine spherical interpolation — the shortest route over the
 * surface, not a straight chord — lifted by a smooth arch so it reads as a
 * connection flying above the planet and rejoining it at both ends. The whole
 * polyline is computed once at build time, so the animation loop only ever
 * lerps between two neighbouring points instead of evaluating trigonometry per
 * flight per frame.
 */
export function greatCirclePath(
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number,
  segments = 64,
  lift = 0.16,
): Float32Array {
  latLngToVec3(aLat, aLng, 1, _gcFrom).normalize();
  latLngToVec3(bLat, bLng, 1, _gcTo).normalize();

  const dot = THREE.MathUtils.clamp(_gcFrom.dot(_gcTo), -1, 1);
  const omega = Math.acos(dot);
  const s = Math.sin(omega);

  const out = new Float32Array((segments + 1) * 3);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let x: number;
    let y: number;
    let z: number;
    if (omega < 1e-4) {
      x = _gcFrom.x;
      y = _gcFrom.y;
      z = _gcFrom.z;
    } else {
      const k0 = Math.sin((1 - t) * omega) / s;
      const k1 = Math.sin(t * omega) / s;
      x = _gcFrom.x * k0 + _gcTo.x * k1;
      y = _gcFrom.y * k0 + _gcTo.y * k1;
      z = _gcFrom.z * k0 + _gcTo.z * k1;
    }
    const len = Math.hypot(x, y, z) || 1;
    const h = (GLOBE_RADIUS * (1.004 + lift * Math.sin(Math.PI * t))) / len;
    out[i * 3] = x * h;
    out[i * 3 + 1] = y * h;
    out[i * 3 + 2] = z * h;
  }
  return out;
}

/**
 * Convert latitude/longitude to a point on the sphere, matching the UV layout
 * of three's `SphereGeometry` so nodes land on the correct landmasses.
 */
export function latLngToVec3(
  lat: number,
  lng: number,
  r = GLOBE_RADIUS,
  target = new THREE.Vector3(),
): THREE.Vector3 {
  const polar = (90 - lat) * DEG2RAD;
  const theta = (lng + 180) * DEG2RAD;
  return target.set(
    -r * Math.sin(polar) * Math.cos(theta),
    r * Math.cos(polar),
    r * Math.sin(polar) * Math.sin(theta),
  );
}
