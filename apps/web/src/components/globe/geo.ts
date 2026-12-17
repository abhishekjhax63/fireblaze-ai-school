import * as THREE from "three";

/**
 * The planet's radius in scene units.
 *
 * The Earth is a single sphere of this radius; every shell around it — the
 * cloud deck, the atmosphere limb — is expressed as a small scalar multiple of
 * it, so the whole planet scales from one number.
 */
export const GLOBE_RADIUS = 1;

/**
 * A geographical anchor for the connection network. `lat`/`lng` are real-world
 * decimal degrees; the network is a decorative reading of a connected learning
 * community, but it is laid out on the real planet so the arcs read true.
 */
export type GeoNode = {
  name: string;
  lat: number;
  lng: number;
  /** Hubs are drawn slightly larger and carry more of the connections. */
  hub?: boolean;
};

/** Nagpur is the institute's home, so it anchors the densest part of the web. */
export const GEO_NODES: GeoNode[] = [
  { name: "Nagpur", lat: 21.146, lng: 79.088, hub: true },
  { name: "Mumbai", lat: 19.076, lng: 72.878, hub: true },
  { name: "Delhi", lat: 28.614, lng: 77.209, hub: true },
  { name: "Bengaluru", lat: 12.972, lng: 77.594, hub: true },
  { name: "Hyderabad", lat: 17.385, lng: 78.487 },
  { name: "Pune", lat: 18.52, lng: 73.856 },
  { name: "Chennai", lat: 13.083, lng: 80.271 },
  { name: "Kolkata", lat: 22.573, lng: 88.364 },
  { name: "Dubai", lat: 25.205, lng: 55.271, hub: true },
  { name: "Singapore", lat: 1.352, lng: 103.82, hub: true },
  { name: "Tokyo", lat: 35.676, lng: 139.65 },
  { name: "Sydney", lat: -33.868, lng: 151.209 },
  { name: "London", lat: 51.507, lng: -0.128, hub: true },
  { name: "Berlin", lat: 52.52, lng: 13.405 },
  { name: "New York", lat: 40.713, lng: -74.006, hub: true },
  { name: "San Francisco", lat: 37.775, lng: -122.419, hub: true },
  { name: "Toronto", lat: 43.653, lng: -79.383 },
  { name: "São Paulo", lat: -23.551, lng: -46.633 },
  { name: "Nairobi", lat: -1.292, lng: 36.822 },
  { name: "Cape Town", lat: -33.925, lng: 18.424 },
];

/**
 * Pairs of node indices to connect. Deliberately not a complete graph — a
 * plausible hub-and-spoke mesh reads as a network, a full mesh reads as a mess.
 * The third field marks a path as dotted (a lighter "orbital" link).
 */
export const GEO_LINKS: Array<[number, number, boolean?]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 9, true],
  [0, 8, true],
  [0, 11, true],
  [1, 8],
  [1, 18, true],
  [2, 8],
  [2, 12],
  [3, 9],
  [3, 4],
  [3, 5],
  [4, 6],
  [7, 9, true],
  [7, 2],
  [8, 12],
  [8, 18],
  [9, 10],
  [9, 11],
  [10, 15, true],
  [10, 11],
  [11, 3, true],
  [12, 14],
  [12, 13],
  [12, 19, true],
  [14, 16],
  [14, 15],
  [15, 10],
  [15, 11],
  [16, 15],
  [17, 14, true],
  [17, 19],
  [18, 8],
  [18, 19],
  [6, 9, true],
  [13, 8],
  [19, 17],
];

const DEG2RAD = Math.PI / 180;
const _from = new THREE.Vector3();
const _to = new THREE.Vector3();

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

/**
 * Sample a great-circle path between two nodes, lifted off the surface so the
 * arc reads as a connection flying over the planet rather than a line drawn on
 * it. `lift` peaks at the midpoint, so the path leaves and rejoins the surface
 * smoothly.
 */
export function buildArc(
  a: GeoNode,
  b: GeoNode,
  segments = 40,
  lift = 0.16,
): THREE.Vector3[] {
  latLngToVec3(a.lat, a.lng, 1, _from).normalize();
  latLngToVec3(b.lat, b.lng, 1, _to).normalize();

  const dot = THREE.MathUtils.clamp(_from.dot(_to), -1, 1);
  const omega = Math.acos(dot);
  const s = Math.sin(omega);

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = new THREE.Vector3();
    if (omega < 1e-4) {
      p.copy(_from);
    } else {
      p.copy(_from)
        .multiplyScalar(Math.sin((1 - t) * omega) / s)
        .addScaledVector(_to, Math.sin(t * omega) / s);
    }
    const h = 1.004 + lift * Math.sin(Math.PI * t);
    p.normalize().multiplyScalar(GLOBE_RADIUS * h);
    pts.push(p);
  }
  return pts;
}
