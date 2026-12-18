"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { brand, perf, pointer, qualityRank, type Quality } from "@/lib/scene-store";
import { GLOBE_RADIUS, greatCirclePath } from "./geo";
import { arcFragment, arcVertex, nodeFragment, nodeVertex } from "./shaders";

/**
 * The Fireblaze global intelligence network.
 *
 * A decorative reading of a connected world: real named cities, real
 * great-circle routes across the planet, small aircraft flying the long-haul
 * legs, and a signature knowledge hub at Nagpur. It is an illustration of global
 * connectivity — not live aviation data and not a claim that Fireblaze operates
 * anywhere except where it says it does.
 *
 * Everything lives inside the planet's group, so the whole network turns with
 * the Earth and is depth-tested against the surface: a route crossing the far
 * side is genuinely occluded instead of being drawn over the disc.
 *
 * Three draw calls carry the entire network:
 *   • one `lineSegments` for every route, in four visual styles
 *   • one `instancedMesh` for the aircraft silhouettes
 *   • one `points` for the cities and the hub
 * plus one short `lineSegments` for the aircraft trails.
 *
 * The routes and cities are built once per quality tier; the animation loop only
 * ever moves aircraft along a precomputed polyline, so it allocates nothing and
 * never runs trigonometry per frame.
 */

/** The named cities the network is drawn between, in [lat, lon]. */
const CITIES: { name: string; lat: number; lon: number; hub?: boolean }[] = [
  { name: "Nagpur", lat: 21.146, lon: 79.088, hub: true },
  { name: "Mumbai", lat: 19.076, lon: 72.878 },
  { name: "Delhi", lat: 28.614, lon: 77.209 },
  { name: "Bengaluru", lat: 12.972, lon: 77.594 },
  { name: "Singapore", lat: 1.352, lon: 103.82 },
  { name: "Dubai", lat: 25.205, lon: 55.271 },
  { name: "London", lat: 51.507, lon: -0.128 },
  { name: "New York", lat: 40.713, lon: -74.006 },
  { name: "Tokyo", lat: 35.676, lon: 139.65 },
  { name: "Sydney", lat: -33.868, lon: 151.209 },
];

/**
 * Route styles.
 *   0 luminous white      — the thin connective tissue
 *   1 orange dotted       — a flight path
 *   2 golden arc          — a warm, more prominent connection
 *   3 animated dash       — a slow, drifting signal
 */
const ROUTES: [number, number, number][] = [
  // The Nagpur hub's spokes.
  [0, 1, 0],
  [0, 2, 0],
  [0, 3, 1],
  [0, 4, 2],
  [0, 5, 0],
  [0, 7, 3],
  // The rest of the mesh — deliberately sparse so the globe never tangles.
  [1, 5, 1],
  [2, 5, 0],
  [2, 6, 1],
  [5, 6, 2],
  [6, 7, 0],
  [4, 8, 0],
  [4, 9, 1],
  [8, 7, 2],
  [8, 6, 3],
  [5, 4, 3],
  [1, 7, 1],
];

/** Index into `CITIES` of the hub, so nothing else has to hard-code "0". */
const HUB = CITIES.findIndex((c) => c.hub);

/**
 * The long-haul legs the aircraft fly, as [cityIndexA, cityIndexB, speed,
 * phase, direction]. Only intercontinental pairs are used, so the aircraft read
 * as real flights rather than shuttles.
 */
const FLIGHTS: [number, number, number, number, number][] = [
  [5, 6, 0.0135, 0.10, 1], // Dubai → London
  [6, 7, 0.0122, 0.62, -1], // London → New York
  [8, 7, 0.0140, 0.31, 1], // Tokyo → New York
  [4, 8, 0.0152, 0.78, -1], // Singapore → Tokyo
  [4, 9, 0.0130, 0.45, 1], // Singapore → Sydney
  [2, 6, 0.0128, 0.05, -1], // Delhi → London
  [1, 7, 0.0118, 0.88, 1], // Mumbai → New York
  [5, 4, 0.0160, 0.24, -1], // Dubai → Singapore
];

const MAX_PLANES = FLIGHTS.length;
const TRAIL_SEGS = 5;
const PLANE_SCALE = 0.032;
/** Progress distance between the two ends of one trail dash. */
const TRAIL_DASH = 0.010;

/** The route polyline resolution — long legs get more points, so the curve
 *  stays smooth without wasting vertices on short hops. */
const ARC_SEGMENTS = 72;

const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The aircraft and trail colours at each end of the journey. */
const PLANE_COOL = new THREE.Color("#EAF2FF");
const PLANE_WARM = new THREE.Color("#FFF6E6");
const TRAIL_COOL = new THREE.Color("#C9DEFF");
const TRAIL_WARM = new THREE.Color("#FFD9A8");

/**
 * The phase of one route's travelling pulse. Kept as a pure function of the
 * route index so the node flashes can be derived from the very same seed.
 */
const routeSeed = (ri: number) => (ri * 0.618 + 0.11) % 1;

/**
 * A city's activation seed, taken from the first route that touches it.
 *
 * A route's pulse leaves its origin and reaches its destination on the same
 * wrap instant, so seeding a node from an incident route makes that city light
 * up exactly as a signal arrives — the arrival §05 describes, rather than the
 * two unrelated timers that only looked coincidental.
 */
function nodeSeed(cityIndex: number) {
  for (let ri = 0; ri < ROUTES.length; ri++) {
    const [a, b] = ROUTES[ri];
    if (a === cityIndex || b === cityIndex) return routeSeed(ri);
  }
  return (cityIndex * 0.137 + 0.05) % 1;
}

/* ------------------------------------------------------------- route mesh */

function buildRoutes() {
  const pos: number[] = [];
  const prog: number[] = [];
  const seed: number[] = [];
  const style: number[] = [];
  const dash: number[] = [];

  ROUTES.forEach(([i, j, s], ri) => {
    const a = CITIES[i];
    const b = CITIES[j];
    const pts = greatCirclePath(a.lat, a.lon, b.lat, b.lon, ARC_SEGMENTS);
    const n = ARC_SEGMENTS;
    const rs = routeSeed(ri);

    // Dash density follows the route's measured arc length rather than a fixed
    // count, so a short hop and a transcontinental leg both read as the same
    // dotted line instead of one being a solid stroke and the other aliased
    // noise the polyline is too coarse to resolve.
    let len = 0;
    for (let k = 1; k <= n; k++) {
      const o = k * 3;
      len += Math.hypot(
        pts[o] - pts[o - 3],
        pts[o + 1] - pts[o - 2],
        pts[o + 2] - pts[o - 1],
      );
    }
    const f = Math.min(46, Math.max(7, Math.round(len * 26)));

    for (let k = 0; k < n; k++) {
      const p0 = k * 3;
      const p1 = (k + 1) * 3;
      pos.push(
        pts[p0], pts[p0 + 1], pts[p0 + 2],
        pts[p1], pts[p1 + 1], pts[p1 + 2],
      );
      prog.push(k / n, (k + 1) / n);
      seed.push(rs, rs);
      style.push(s, s);
      dash.push(f, f);
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("aProg", new THREE.Float32BufferAttribute(prog, 1));
  geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  geometry.setAttribute("aStyle", new THREE.Float32BufferAttribute(style, 1));
  geometry.setAttribute("aDash", new THREE.Float32BufferAttribute(dash, 1));

  return geometry;
}

/**
 * Sample one of the precomputed polylines at `t`, writing into `out`.
 *
 * Located at module scope so the frame loop never builds a new closure, and
 * implemented as a plain linear interpolation between two stored points so a
 * moving aircraft costs no trigonometry at all.
 */
function samplePath(path: Float32Array, t: number, out: THREE.Vector3) {
  const clamped = t < 0 ? 0 : t > 1 ? 1 : t;
  const scaled = clamped * ARC_SEGMENTS;
  const i = Math.min(ARC_SEGMENTS - 1, Math.floor(scaled));
  const f = scaled - i;
  const a = i * 3;
  const b = a + 3;
  out.set(
    path[a] + (path[b] - path[a]) * f,
    path[a + 1] + (path[b + 1] - path[a + 1]) * f,
    path[a + 2] + (path[b + 2] - path[a + 2]) * f,
  );
  return out;
}

/* ------------------------------------------------------------ city nodes */

function buildNodes() {
  const pos: number[] = [];
  const seed: number[] = [];
  const hub: number[] = [];
  CITIES.forEach((c, i) => {
    const r = GLOBE_RADIUS * 1.006;
    const phi = (90 - c.lat) * (Math.PI / 180);
    const theta = (c.lon + 180) * (Math.PI / 180);
    const st = Math.sin(phi);
    pos.push(
      -r * st * Math.cos(theta),
      r * Math.cos(phi),
      r * st * Math.sin(theta),
    );
    seed.push(nodeSeed(i));
    hub.push(i === HUB ? 1 : 0);
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  geometry.setAttribute("aHub", new THREE.Float32BufferAttribute(hub, 1));
  return geometry;
}

/* -------------------------------------------------------------- aircraft */

/**
 * A swept-wing jet silhouette, drawn as a flat shape in the local X/Y plane
 * with its nose along +Y and normalised to unit length. The instance matrix
 * then maps Y onto the route tangent and Z onto the local vertical, so the
 * aircraft banks along the path exactly as a flight-tracking indicator does.
 */
function buildPlaneGeometry() {
  const outline: [number, number][] = [
    [0, 0.5],
    [0.045, 0.30],
    [0.075, 0.10],
    [0.40, -0.10],
    [0.40, -0.20],
    [0.085, -0.14],
    [0.10, -0.36],
    [0.26, -0.46],
    [0.26, -0.50],
    [0.05, -0.44],
    [0, -0.46],
    [-0.05, -0.44],
    [-0.26, -0.50],
    [-0.26, -0.46],
    [-0.10, -0.36],
    [-0.085, -0.14],
    [-0.40, -0.20],
    [-0.40, -0.10],
    [-0.075, 0.10],
    [-0.045, 0.30],
  ];
  const shape = new THREE.Shape();
  shape.moveTo(outline[0][0], outline[0][1]);
  for (let i = 1; i < outline.length; i++) {
    shape.lineTo(outline[i][0], outline[i][1]);
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

/* ------------------------------------------------------------ hub label */

/**
 * The Nagpur hub's glass location label, drawn once into a canvas texture and
 * shown as a camera-facing sprite. Drawing it here rather than as DOM keeps the
 * label in the same depth buffer as the planet, so it is hidden behind the
 * Earth's limb exactly like everything else in the network.
 */
function makeHubTexture(): THREE.CanvasTexture {
  const W = 512;
  const H = 160;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const ctx = canvas.getContext("2d");
  if (!ctx) return texture;

  const pad = 9;
  const x = pad;
  const y = pad;
  const w = W - pad * 2;
  const h = H - pad * 2;
  const r = h / 2;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();

  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, "rgba(255, 244, 223, 0.34)");
  fill.addColorStop(1, "rgba(255, 168, 90, 0.16)");
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255, 224, 176, 0.88)";
  ctx.stroke();

  ctx.fillStyle = "#FFF6E6";
  ctx.font =
    "600 50px ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const spaced = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ("letterSpacing" in spaced) spaced.letterSpacing = "3px";
  ctx.fillText("NAGPUR · INDIA", W / 2, H / 2 + 2);

  texture.needsUpdate = true;
  return texture;
}

/* ------------------------------------------------------------ component */

export default function ConnectionNetwork({ quality }: { quality: Quality }) {
  const { gl } = useThree();
  const root = useRef<THREE.Group>(null);
  const planeRef = useRef<THREE.InstancedMesh>(null);
  const trailRef = useRef<THREE.LineSegments>(null);
  const labelRef = useRef<THREE.Sprite>(null);

  const rank = qualityRank(quality);
  /** The network degrades with the device rather than disappearing. */
  const planes = rank >= 3 ? MAX_PLANES : rank === 2 ? 4 : 0;
  const withLabel = rank >= 2;

  const routeGeo = useMemo(buildRoutes, []);
  const nodeGeo = useMemo(buildNodes, []);
  const planeGeo = useMemo(buildPlaneGeometry, []);

  const { flightPaths, flightGeo } = useMemo(() => {
    const paths: Float32Array[] = [];
    const out = new Float32Array(MAX_PLANES * TRAIL_SEGS * 2 * 3);
    for (const [a, b] of FLIGHTS) {
      paths.push(
        greatCirclePath(
          CITIES[a].lat,
          CITIES[a].lon,
          CITIES[b].lat,
          CITIES[b].lon,
          ARC_SEGMENTS,
        ),
      );
    }
    const g = new THREE.BufferGeometry();
    const attr = new THREE.BufferAttribute(out, 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", attr);
    return { flightPaths: paths, flightGeo: g };
  }, []);

  const arcMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: arcVertex,
        fragmentShader: arcFragment,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uWhite: { value: new THREE.Color("#FFE6C4") },
          uOrange: { value: new THREE.Color("#FF7A1F") },
          uGold: { value: new THREE.Color("#FFB25E") },
          // The routes carry the brand's orange glow across the whole journey,
          // so both palette slots are warm: the "cool" slot holds the deeper
          // orange the network wears over the blue Earth, warming further as the
          // surface transforms.
          uCool: { value: new THREE.Color("#FF6B1A") },
          uCoolPulse: { value: new THREE.Color("#FFB870") },
          uBrand: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uPointerActive: { value: 0 },
          uAspect: { value: 1 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  const nodeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: nodeVertex,
        fragmentShader: nodeFragment,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: rank >= 2 ? 4.2 : 3.4 },
          uNode: { value: new THREE.Color("#FF6B00") },
          uCore: { value: new THREE.Color("#FFF4DF") },
          // The cool node palette for the natural blue Earth.
          uNodeCool: { value: new THREE.Color("#7FB6FF") },
          uCoreCool: { value: new THREE.Color("#EDF5FF") },
          uBrand: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uPointerActive: { value: 0 },
          uAspect: { value: 1 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [rank],
  );

  const planeMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#FFF6E6"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const trailMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#FFD9A8"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const hubTexture = useMemo(
    () => (withLabel ? makeHubTexture() : null),
    [withLabel],
  );

  useEffect(
    () => () => {
      routeGeo.dispose();
      nodeGeo.dispose();
      planeGeo.dispose();
      flightGeo.dispose();
      arcMat.dispose();
      nodeMat.dispose();
      planeMat.dispose();
      trailMat.dispose();
      hubTexture?.dispose();
    },
    [
      routeGeo,
      nodeGeo,
      planeGeo,
      flightGeo,
      arcMat,
      nodeMat,
      planeMat,
      trailMat,
      hubTexture,
    ],
  );

  // Scratch objects, reused every frame — the loop allocates nothing.
  const scratch = useMemo(
    () => ({
      right: new THREE.Vector3(),
      forward: new THREE.Vector3(),
      up: new THREE.Vector3(),
      matrix: new THREE.Matrix4(),
      pos: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((state) => {
    const net = brand.value;
    const g = root.current;
    if (!g) return;

    const t = state.clock.elapsedTime;
    arcMat.uniforms.uTime.value = t;
    nodeMat.uniforms.uTime.value = t;
    nodeMat.uniforms.uPixelRatio.value = gl.getPixelRatio();

    // The network is one persistent system that lives on both planets. It is
    // present from the first frame on the natural blue Earth and simply changes
    // climate as the surface warms — nothing is remounted, no aircraft restart.
    // The blue Earth carries a slightly lighter reading (fewer, finer lines);
    // the final branded planet runs the full network and adds the hub label.
    const routeOp = 0.6 + 0.4 * net;
    const cityOp = 0.85 + 0.15 * net;
    const planeOp = 0.75 + 0.25 * net;
    const labelOp = sstep(0.5, 0.9, net);

    arcMat.uniforms.uBrand.value = net;
    nodeMat.uniforms.uBrand.value = net;

    // A cursor brushing the planet lifts the geography it is actually passing
    // over — proximity, not a blanket brightness change, so the network reads
    // as responsive rather than merely louder while the mouse is moving. The
    // activation decays with the pointer's energy, so the highlight releases
    // when the cursor comes to rest.
    const aspect = state.size.width / Math.max(1, state.size.height);
    const active = Math.min(1, pointer.speed * 4);

    arcMat.uniforms.uPointerActive.value = active;
    arcMat.uniforms.uAspect.value = aspect;
    (arcMat.uniforms.uPointer.value as THREE.Vector2).set(pointer.x, pointer.y);

    nodeMat.uniforms.uPointerActive.value = active;
    nodeMat.uniforms.uAspect.value = aspect;
    (nodeMat.uniforms.uPointer.value as THREE.Vector2).set(pointer.x, pointer.y);

    arcMat.uniforms.uOpacity.value = routeOp * 0.92;
    nodeMat.uniforms.uOpacity.value = cityOp;

    // The aircraft and their trails re-tone with the same transformation: soft
    // white over the blue Earth, warm ivory over the branded planet.
    planeMat.color.copy(PLANE_COOL).lerp(PLANE_WARM, net);
    trailMat.color.copy(TRAIL_COOL).lerp(TRAIL_WARM, net);

    const showPlanes = planes > 0 && planeOp > 0.01 && !perf.degraded;
    const planeMesh = planeRef.current;
    const trailMesh = trailRef.current;

    if (!showPlanes) {
      if (planeMesh) planeMesh.visible = false;
      if (trailMesh) trailMesh.visible = false;
    } else if (planeMesh && trailMesh) {
      planeMesh.visible = true;
      trailMesh.visible = true;
      planeMat.opacity = planeOp;
      trailMat.opacity = planeOp * 0.8;

      const trailAttr = flightGeo.getAttribute("position") as THREE.BufferAttribute;
      const trailArr = trailAttr.array as Float32Array;

      for (let i = 0; i < planes; i++) {
        const [, , speed, phase, dirSign] = FLIGHTS[i];
        const path = flightPaths[i];
        const raw = (t * speed + phase) % 1;
        const prog = dirSign > 0 ? raw : 1 - raw;

        samplePath(path, prog, scratch.pos);
        samplePath(path, prog + dirSign * 0.004, scratch.tangent);
        scratch.tangent.sub(scratch.pos).normalize();

        scratch.up.copy(scratch.pos).normalize();
        scratch.right.crossVectors(scratch.tangent, scratch.up).normalize();
        if (scratch.right.lengthSq() < 1e-6) {
          scratch.right.set(1, 0, 0);
        }
        // Re-orthogonalise so the basis stays exact on every frame.
        scratch.forward
          .crossVectors(scratch.up, scratch.right)
          .normalize();

        scratch.right.multiplyScalar(PLANE_SCALE);
        scratch.forward.multiplyScalar(PLANE_SCALE);
        scratch.up.multiplyScalar(PLANE_SCALE);
        scratch.matrix.makeBasis(scratch.right, scratch.forward, scratch.up);
        scratch.matrix.setPosition(scratch.pos);
        planeMesh.setMatrixAt(i, scratch.matrix);

        // The trail: short dashes receding along the path behind the aircraft.
        const base = i * TRAIL_SEGS * 6;
        for (let k = 0; k < TRAIL_SEGS; k++) {
          const o = base + k * 6;
          const t0 = prog - dirSign * (k * 2 + 1) * TRAIL_DASH;
          const t1 = prog - dirSign * (k * 2 + 2) * TRAIL_DASH;
          if (t1 < 0 || t1 > 1 || t0 < 0 || t0 > 1) {
            // Off the end of the route — collapse the dash to nothing.
            trailArr[o] = trailArr[o + 1] = trailArr[o + 2] = 0;
            trailArr[o + 3] = trailArr[o + 4] = trailArr[o + 5] = 0;
            continue;
          }
          samplePath(path, t0, scratch.pos);
          trailArr[o] = scratch.pos.x;
          trailArr[o + 1] = scratch.pos.y;
          trailArr[o + 2] = scratch.pos.z;
          samplePath(path, t1, scratch.pos);
          trailArr[o + 3] = scratch.pos.x;
          trailArr[o + 4] = scratch.pos.y;
          trailArr[o + 5] = scratch.pos.z;
        }
      }

      planeMesh.instanceMatrix.needsUpdate = true;
      planeMesh.count = planes;
      trailAttr.needsUpdate = true;
      flightGeo.setDrawRange(0, planes * TRAIL_SEGS * 2);
    }

    const label = labelRef.current;
    if (label) {
      const visible = labelOp > 0.01;
      label.visible = visible;
      if (visible) {
        (label.material as THREE.SpriteMaterial).opacity = labelOp;
      }
    }
  });

  if (rank <= 0) return null;

  const hubPos = CITIES[HUB];
  const hubPhi = (90 - hubPos.lat) * (Math.PI / 180);
  const hubTheta = (hubPos.lon + 180) * (Math.PI / 180);
  const hubR = GLOBE_RADIUS * 1.085;
  const hubSt = Math.sin(hubPhi);

  return (
    <group ref={root}>
      <lineSegments geometry={routeGeo} material={arcMat} frustumCulled={false} />

      <points geometry={nodeGeo} material={nodeMat} frustumCulled={false} />

      {planes > 0 && (
        <>
          <instancedMesh
            ref={planeRef}
            args={[planeGeo, planeMat, MAX_PLANES]}
            count={planes}
            frustumCulled={false}
          />
          <lineSegments
            ref={trailRef}
            geometry={flightGeo}
            material={trailMat}
            frustumCulled={false}
          />
        </>
      )}

      {withLabel && hubTexture && (
        <sprite
          ref={labelRef}
          position={[
            -hubR * hubSt * Math.cos(hubTheta),
            hubR * Math.cos(hubPhi),
            hubR * hubSt * Math.sin(hubTheta),
          ]}
          scale={[0.19, 0.06, 1]}
        >
          <spriteMaterial
            map={hubTexture}
            transparent
            opacity={0}
            depthTest
            depthWrite={false}
          />
        </sprite>
      )}
    </group>
  );
}
