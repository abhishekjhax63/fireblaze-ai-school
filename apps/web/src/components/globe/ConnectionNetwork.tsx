"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { brand, type Quality } from "@/lib/scene-store";
import { GLOBE_RADIUS } from "./geo";
import { arcFragment, arcVertex, nodeFragment, nodeVertex } from "./shaders";

/**
 * The global connection network.
 *
 * As the Earth transforms into its branded orange-and-ivory state, a decorative
 * network of learning-community links appears over it: ivory great-circle arcs
 * carrying a travelling warm pulse, a few dotted orange-red "orbital" paths that
 * extend past the globe's silhouette, and small luminous nodes marking the
 * points. Pure decoration — it represents a connected learning community, not
 * any verified Fireblaze location.
 *
 * It lives inside the planet's group, so every arc and node rotates with the
 * Earth. Everything is depth-tested against the surface, so a path crossing the
 * far side is correctly occluded instead of drawn over the disc, and the whole
 * group is hidden (and unsubmitted) while the transformation is near zero.
 */

/** Node points — a balanced spread of recognisable world cities, in [lat, lon]. */
const NODES: [number, number][] = [
  [21.15, 79.09], // Nagpur — the home hub
  [19.07, 72.87], // Mumbai
  [28.61, 77.21], // Delhi
  [1.35, 103.82], // Singapore
  [25.2, 55.27], // Dubai
  [51.51, -0.13], // London
  [40.71, -74.01], // New York
  [37.77, -122.42], // San Francisco
  [-33.87, 151.21], // Sydney
  [35.68, 139.69], // Tokyo
  [-23.55, -46.63], // São Paulo
  [30.04, 31.24], // Cairo
  [-1.29, 36.82], // Nairobi
  [55.75, 37.62], // Moscow
];

/** Which nodes are linked — a hub-and-spoke community, deliberately sparse. */
const LINKS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 10], [0, 11], [0, 9], [0, 8],
  [1, 4], [3, 9], [3, 8], [4, 5], [5, 6], [6, 7], [6, 10], [7, 9],
  [11, 5], [12, 11], [12, 0], [13, 5],
];

/** Dotted orbital paths that sweep outside the globe's silhouette. */
const ORBITS = [
  { r: 1.24, ex: 0.36, ez: 0.24 },
  { r: 1.42, ex: -0.5, ez: 0.62 },
  { r: 1.6, ex: 1.16, ez: -0.34 },
];

const TAU = Math.PI * 2;

/** Equirectangular lat/lon → a unit vector matching the sphere's own UV grid. */
const toUnit = (lat: number, lon: number) => {
  const phi = ((lon + 180) / 360) * TAU;
  const theta = ((90 - lat) / 180) * Math.PI;
  const st = Math.sin(theta);
  return new THREE.Vector3(
    -Math.cos(phi) * st,
    Math.cos(theta),
    Math.sin(phi) * st,
  );
};

const NODE_VEC = NODES.map(([lat, lon]) => toUnit(lat, lon));

function buildArcs() {
  const SEG = 84;
  const pos: number[] = [];
  const prog: number[] = [];
  const seed: number[] = [];
  const dash: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const p = new THREE.Vector3();
  const prev = new THREE.Vector3();

  LINKS.forEach(([i, j], li) => {
    a.copy(NODE_VEC[i]);
    b.copy(NODE_VEC[j]);
    const ang = a.angleTo(b);
    // Longer links bow further from the surface, so the network has depth.
    const bulge = 0.05 + 0.16 * (ang / Math.PI);
    const s = (li * 0.618) % 1;
    for (let k = 0; k <= SEG; k++) {
      const t = k / SEG;
      p.copy(a).lerp(b, t).normalize();
      p.multiplyScalar(GLOBE_RADIUS * (1.004 + bulge * Math.sin(Math.PI * t)));
      if (k > 0) {
        pos.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
        const t0 = (k - 1) / SEG;
        prog.push(t0, t);
        seed.push(s, s);
        dash.push(0, 0);
      }
      prev.copy(p);
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aProg", new THREE.Float32BufferAttribute(prog, 1));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  geo.setAttribute("aDash", new THREE.Float32BufferAttribute(dash, 1));
  return geo;
}

function buildOrbits() {
  const PER = 160;
  const pos: number[] = [];
  const prog: number[] = [];
  const seed: number[] = [];
  const dash: number[] = [];
  const euler = new THREE.Euler();

  ORBITS.forEach((o, oi) => {
    euler.set(o.ex, 0, o.ez);
    const s = (oi * 0.37 + 0.12) % 1;
    const prev = new THREE.Vector3();
    for (let k = 0; k <= PER; k++) {
      const t = k / PER;
      const v = new THREE.Vector3(
        Math.cos(t * TAU) * o.r,
        0,
        Math.sin(t * TAU) * o.r,
      ).applyEuler(euler);
      if (k > 0) {
        pos.push(prev.x, prev.y, prev.z, v.x, v.y, v.z);
        const t0 = (k - 1) / PER;
        prog.push(t0, t);
        seed.push(s, s);
        dash.push(1, 1);
      }
      prev.copy(v);
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aProg", new THREE.Float32BufferAttribute(prog, 1));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  geo.setAttribute("aDash", new THREE.Float32BufferAttribute(dash, 1));
  return geo;
}

function buildNodes() {
  const pos: number[] = [];
  const seed: number[] = [];
  NODE_VEC.forEach((v, i) => {
    const p = v.clone().multiplyScalar(GLOBE_RADIUS * 1.008);
    pos.push(p.x, p.y, p.z);
    seed.push((i * 0.137) % 1);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  return geo;
}

export default function ConnectionNetwork({ quality }: { quality: Quality }) {
  const { gl } = useThree();
  const root = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.LineSegments>(null);

  const arcGeo = useMemo(buildArcs, []);
  const orbitGeo = useMemo(buildOrbits, []);
  const nodeGeo = useMemo(buildNodes, []);

  const arcMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: arcVertex,
        fragmentShader: arcFragment,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#FFF4DF") },
          uPulse: { value: new THREE.Color("#FFAA33") },
          uDashFreq: { value: 0 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  const orbitMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: arcVertex,
        fragmentShader: arcFragment,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#E54B1D") },
          uPulse: { value: new THREE.Color("#FF6B00") },
          uDashFreq: { value: 90 },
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
          uSize: { value: quality === "low" ? 2.0 : 2.8 },
          uNode: { value: new THREE.Color("#FF6B00") },
          uCore: { value: new THREE.Color("#FFF4DF") },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [quality],
  );

  useEffect(
    () => () => {
      arcGeo.dispose();
      orbitGeo.dispose();
      nodeGeo.dispose();
      arcMat.dispose();
      orbitMat.dispose();
      nodeMat.dispose();
    },
    [arcGeo, orbitGeo, nodeGeo, arcMat, orbitMat, nodeMat],
  );

  useFrame((state, delta) => {
    // Appears with the brand and holds once it is complete; never resets.
    const o = brand.value;
    const g = root.current;
    if (g) g.visible = o > 0.02;
    if (!g || !g.visible) return;

    const t = state.clock.elapsedTime;
    arcMat.uniforms.uTime.value = t;
    orbitMat.uniforms.uTime.value = t;
    nodeMat.uniforms.uTime.value = t;
    nodeMat.uniforms.uPixelRatio.value = gl.getPixelRatio();

    arcMat.uniforms.uOpacity.value = o * 0.9;
    orbitMat.uniforms.uOpacity.value = o * 0.55;
    nodeMat.uniforms.uOpacity.value = o;

    // The dotted orbits sweep slowly, independent of the planet's own turn.
    if (orbitRef.current) orbitRef.current.rotation.y += delta * 0.05;
  });

  // The network is decorative: skipped entirely on low-power devices.
  if (quality === "low") return null;

  return (
    <group ref={root} visible={false}>
      <lineSegments
        geometry={arcGeo}
        material={arcMat}
        frustumCulled={false}
      />
      <lineSegments
        ref={orbitRef}
        geometry={orbitGeo}
        material={orbitMat}
        frustumCulled={false}
      />
      <points geometry={nodeGeo} material={nodeMat} frustumCulled={false} />
    </group>
  );
}
