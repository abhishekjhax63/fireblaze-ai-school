"use client";

import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadGlobeTextures, type GlobeTextures } from "@/lib/globe-textures";
import { sampleEarth } from "@/lib/environment";
import { pointer, scroll, type Quality } from "@/lib/scene-store";
import { GLOBE_RADIUS, latLonToVec3 } from "./geo";
import { STATIONS, frameStation, smooth01 } from "./camera-path";
import {
  atmoFragment,
  atmoVertex,
  cloudFragment,
  earthFragment,
  earthVertex,
  nodeFragment,
  nodeVertex,
} from "./shaders";

const Z_AXIS = new THREE.Vector3(0, 0, 1);
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const _target = new THREE.Vector3();
const _look = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _sun = new THREE.Vector3();

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The persistent Fireblaze Earth.
 *
 * Mounted once for the whole site and never unmounted between sections. The
 * camera travels around a stylised, geographically-accurate orange-and-ivory
 * planet — luminous ivory continents, warm orange oceans, an independent cloud
 * shell, a warm atmospheric limb, and an animated connection network that
 * rotates with the surface. There is deliberately no star field and no blue
 * NASA sky: the whole object lives inside the brand's orange/cream family.
 */
export default function GlobeScene({ quality }: { quality: Quality }) {
  const [tex, setTex] = useState<GlobeTextures | null>(null);
  const globe = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const sunRef = useRef(new THREE.Vector3(1, 0.28, -0.5));

  useEffect(() => {
    let alive = true;
    loadGlobeTextures().then((t) => {
      if (alive) setTex(t);
    });
    return () => {
      alive = false;
    };
  }, []);

  const seg = quality === "low" ? 56 : 128;

  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthVertex,
        fragmentShader: earthFragment,
        uniforms: {
          uColor: { value: null },
          uSpec: { value: null },
          uNormal: { value: null },
          uClouds: { value: null },
          uCloudRot: { value: 0 },
          uShadow: { value: quality === "high" ? 1 : 0 },
          uSun: { value: sunRef.current.clone() },
          uNightMix: { value: 0 },
          uSunWarm: { value: 0.3 },
          uAtmo: { value: 0.9 },
          uAtmoColor: { value: new THREE.Color("#ff9858") },
          uRelief: { value: quality === "low" ? 0.35 : 0.7 },
        },
      }),
    [quality],
  );

  const cloudMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthVertex,
        fragmentShader: cloudFragment,
        uniforms: {
          uMap: { value: null },
          uSun: { value: sunRef.current.clone() },
          uOpacity: { value: quality === "low" ? 0.0 : 0.9 },
        },
        transparent: true,
        depthWrite: false,
      }),
    [quality],
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmoVertex,
        fragmentShader: atmoFragment,
        uniforms: {
          uColor: { value: new THREE.Color("#ff9858") },
          uSun: { value: sunRef.current.clone() },
          uIntensity: { value: 0.95 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    if (!tex) return;
    // Specular and normal maps are data, not colour — keep them out of sRGB.
    tex.spec.colorSpace = THREE.NoColorSpace;
    tex.normal.colorSpace = THREE.NoColorSpace;
    earthMat.uniforms.uColor.value = tex.color;
    earthMat.uniforms.uSpec.value = tex.spec;
    earthMat.uniforms.uNormal.value = tex.normal;
    earthMat.uniforms.uClouds.value = tex.clouds;
    earthMat.needsUpdate = true;
    cloudMat.uniforms.uMap.value = tex.clouds;
    cloudMat.needsUpdate = true;
  }, [tex, earthMat, cloudMat]);

  useFrame((state) => {
    const p = clamp01(scroll.progress);
    const e = sampleEarth(p);

    // The sun makes one revolution around the planet across the whole page —
    // and it does so *relative to the camera*: at sweep 0 the face the viewer
    // is looking at is fully lit, at 0.5 it is mostly shaded, and it swings
    // back around for the closing glow. Expressing the light in the camera's
    // own frame is what keeps the terminator where the layout can afford it,
    // no matter how far the camera has travelled around the planet.
    const a = e.sweep * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    _sun.copy(state.camera.position).normalize();
    const cx = _sun.x;
    const cz = _sun.z;

    const sun = sunRef.current;
    sun.set(cx * ca + cz * sa, 0.42 * ca, -cx * sa + cz * ca).normalize();

    (earthMat.uniforms.uSun.value as THREE.Vector3).copy(sun);
    earthMat.uniforms.uSunWarm.value = e.warm;
    earthMat.uniforms.uNightMix.value = e.night;
    earthMat.uniforms.uAtmo.value = 0.28 + 0.5 * (1 - e.night);
    (earthMat.uniforms.uAtmoColor.value as THREE.Color).setRGB(
      e.atmo[0] / 255,
      e.atmo[1] / 255,
      e.atmo[2] / 255,
      THREE.SRGBColorSpace,
    );

    (cloudMat.uniforms.uSun.value as THREE.Vector3).copy(sun);
    (atmoMat.uniforms.uSun.value as THREE.Vector3).copy(sun);
    (atmoMat.uniforms.uColor.value as THREE.Color).setRGB(
      e.atmo[0] / 255,
      e.atmo[1] / 255,
      e.atmo[2] / 255,
      THREE.SRGBColorSpace,
    );
    atmoMat.uniforms.uIntensity.value = 0.6 * e.rim;

    // The cloud deck drifts independently. Its accumulated rotation is fed back
    // into the surface shader so the shadows the clouds cast stay locked to
    // them rather than sliding across the planet as it turns.
    const cloudRot = state.clock.elapsedTime * 0.014;
    if (cloudRef.current) cloudRef.current.rotation.y = cloudRot;
    earthMat.uniforms.uCloudRot.value = cloudRot;
  });

  if (!tex) return null;

  return (
    <>
      <Rig group={globe} />

      <group ref={globe} rotation={[0.18, -0.6, 0]}>
        <mesh material={earthMat}>
          <sphereGeometry args={[GLOBE_RADIUS, seg, seg]} />
        </mesh>

        {quality === "high" && (
          <CloudShell ref={cloudRef} material={cloudMat} seg={seg} />
        )}

        <ConnectionNetwork quality={quality} />
      </group>

      {/* A hairline of atmosphere: 2.2% larger than the surface, so the limb
          is a thin rim of scattered light rather than a large halo around the
          planet. */}
      <mesh material={atmoMat} scale={1.022}>
        <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ clouds */
const CloudShell = forwardRef<
  THREE.Mesh,
  { material: THREE.ShaderMaterial; seg: number }
>(function CloudShell({ material, seg }, ref) {
  return (
    <mesh ref={ref} scale={1.008} material={material}>
      <sphereGeometry args={[GLOBE_RADIUS, seg, seg]} />
    </mesh>
  );
});

/* ------------------------------------------------------- connection network */

/**
 * Real city coordinates — Fireblaze's home plus the Indian cities its learners
 * come from, and a spread of international hubs. These are a *decorative*
 * representation of a global network, not a verified operational map.
 */
const NODES: { name: string; lat: number; lon: number; hub?: boolean }[] = [
  { name: "Nagpur", lat: 21.1458, lon: 79.0882, hub: true },
  { name: "Mumbai", lat: 19.076, lon: 72.8777 },
  { name: "Pune", lat: 18.5204, lon: 73.8567 },
  { name: "Delhi", lat: 28.6139, lon: 77.209 },
  { name: "Hyderabad", lat: 17.385, lon: 78.4867 },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
  { name: "Dubai", lat: 25.2048, lon: 55.2708 },
  { name: "Singapore", lat: 1.3521, lon: 103.8198 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
  { name: "Sydney", lat: -33.8688, lon: 151.2093 },
  { name: "Berlin", lat: 52.52, lon: 13.405 },
  { name: "London", lat: 51.5074, lon: -0.1278 },
  { name: "New York", lat: 40.7128, lon: -74.006 },
  { name: "Toronto", lat: 43.6532, lon: -79.3832 },
  { name: "San Francisco", lat: 37.7749, lon: -122.4194 },
];

/** Hand-picked links so the web reads as an intentional network, not noise. */
const LINKS: [string, string][] = [
  ["Nagpur", "Mumbai"],
  ["Nagpur", "Pune"],
  ["Nagpur", "Delhi"],
  ["Nagpur", "Hyderabad"],
  ["Nagpur", "Bengaluru"],
  ["Nagpur", "Chennai"],
  ["Nagpur", "Kolkata"],
  ["Nagpur", "Dubai"],
  ["Nagpur", "Singapore"],
  ["Nagpur", "London"],
  ["Nagpur", "New York"],
  ["Dubai", "London"],
  ["Dubai", "Singapore"],
  ["Singapore", "Sydney"],
  ["New York", "London"],
  ["London", "Berlin"],
  ["Toronto", "New York"],
  ["San Francisco", "Tokyo"],
];

/**
 * The animated global connection network: luminous city nodes, thin curved
 * Bézier arcs riding above the surface, and pulses of light travelling along
 * them. It is a child of the globe group, so it turns with the planet, and it
 * is depth-tested against the opaque surface — arcs behind the horizon are
 * correctly occluded rather than floating over the far limb.
 */
function ConnectionNetwork({ quality }: { quality: Quality }) {
  const { dots, rings, nodes, pulses, curves, pulseCount } = useMemo(() => {
    const dirOf = new Map<string, THREE.Vector3>();
    for (const n of NODES) {
      dirOf.set(n.name, latLonToVec3(n.lat, n.lon).normalize());
    }

    const SEG = quality === "low" ? 22 : 40;
    const curves: THREE.QuadraticBezierCurve3[] = [];

    /* Dotted paths — sampled along each arc. */
    const dotPos: number[] = [];
    const dotSize: number[] = [];
    const dotGlow: number[] = [];

    for (const [aName, bName] of LINKS) {
      const a = dirOf.get(aName)!.clone().multiplyScalar(GLOBE_RADIUS * 1.004);
      const b = dirOf.get(bName)!.clone().multiplyScalar(GLOBE_RADIUS * 1.004);
      const angle = a.angleTo(b);

      // The arc lifts off the surface in proportion to how far apart the two
      // cities are: short hops hug the ground, long-haul routes bow high.
      const lift = 0.05 + angle * 0.36;
      const control = a
        .clone()
        .add(b)
        .normalize()
        .multiplyScalar(GLOBE_RADIUS + lift);
      const curve = new THREE.QuadraticBezierCurve3(a, control, b);
      curves.push(curve);

      const steps = Math.max(8, Math.round(SEG * (0.5 + angle * 0.5)));
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const pt = curve.getPoint(u);
        dotPos.push(pt.x, pt.y, pt.z);
        // Denser, brighter near the middle of the arc, tapering at the ends.
        const taper = Math.sin(u * Math.PI);
        dotSize.push(1.1 + taper * 1.1);
        dotGlow.push(0.35 + taper * 0.65);
      }
    }

    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(dotPos, 3),
    );
    dotGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(dotSize, 1));
    dotGeo.setAttribute("aGlow", new THREE.Float32BufferAttribute(dotGlow, 1));

    /* Two tilted orbital paths, in the deep-orange end of the palette. */
    const ringSegs: number[] = [];
    for (const tilt of [0.36, -0.72]) {
      const axis = new THREE.Vector3(
        Math.sin(tilt),
        Math.cos(tilt),
        0,
      ).normalize();
      const v1 = new THREE.Vector3()
        .crossVectors(axis, Z_AXIS)
        .normalize();
      const v2 = new THREE.Vector3().crossVectors(axis, v1).normalize();
      const R = GLOBE_RADIUS * (1.06 + Math.abs(tilt) * 0.02);
      const n = 160;
      let prev: THREE.Vector3 | null = null;
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * Math.PI * 2;
        const pt = v1
          .clone()
          .multiplyScalar(Math.cos(t))
          .addScaledVector(v2, Math.sin(t))
          .multiplyScalar(R);
        if (prev) ringSegs.push(prev.x, prev.y, prev.z, pt.x, pt.y, pt.z);
        prev = pt;
      }
    }
    const ringGeo = new THREE.BufferGeometry();
    ringGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(ringSegs, 3),
    );

    /* City nodes. */
    const nPos: number[] = [];
    const nSize: number[] = [];
    const nGlow: number[] = [];
    for (const n of NODES) {
      const dir = dirOf.get(n.name)!;
      const p = dir.clone().multiplyScalar(GLOBE_RADIUS * 1.006);
      nPos.push(p.x, p.y, p.z);
      nSize.push(n.hub ? 3.1 : 1.7);
      nGlow.push(n.hub ? 1.0 : 0.7);
    }
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(nPos, 3),
    );
    nodeGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(nSize, 1));
    nodeGeo.setAttribute("aGlow", new THREE.Float32BufferAttribute(nGlow, 1));

    /* Travelling pulses — one per arc, offset so they never march in step. */
    const pulseCount = curves.length;
    const pPos = new Float32Array(pulseCount * 3);
    const pSize = new Float32Array(pulseCount);
    const pGlow = new Float32Array(pulseCount);
    for (let i = 0; i < pulseCount; i++) {
      pSize[i] = 2.6;
      pGlow[i] = 1.0;
    }
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pulseGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1));
    pulseGeo.setAttribute("aGlow", new THREE.BufferAttribute(pGlow, 1));

    return {
      dots: dotGeo,
      rings: ringGeo,
      nodes: nodeGeo,
      pulses: pulseGeo,
      curves,
      pulseCount,
    };
  }, [quality]);

  // Point materials share a shape; only the colours differ.
  const dotMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: nodeVertex,
        fragmentShader: nodeFragment,
        uniforms: {
          uPixelRatio: { value: 1 },
          uTime: { value: 0 },
          uColor: { value: new THREE.Color("#ffb27a") },
          uCore: { value: new THREE.Color("#fff6ec") },
          uOpacity: { value: quality === "low" ? 0.5 : 0.72 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [quality],
  );

  const nodeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: nodeVertex,
        fragmentShader: nodeFragment,
        uniforms: {
          uPixelRatio: { value: 1 },
          uTime: { value: 0 },
          uColor: { value: new THREE.Color("#ff7a2f") },
          uCore: { value: new THREE.Color("#fffdf8") },
          uOpacity: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const pulseMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: nodeVertex,
        fragmentShader: nodeFragment,
        uniforms: {
          uPixelRatio: { value: 1 },
          uTime: { value: 0 },
          uColor: { value: new THREE.Color("#ff8a3d") },
          uCore: { value: new THREE.Color("#ffffff") },
          uOpacity: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const ringMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#d73b17"),
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
    [],
  );

  const { gl } = useThree();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pr = gl.getPixelRatio();

    dotMat.uniforms.uTime.value = t;
    dotMat.uniforms.uPixelRatio.value = pr;
    nodeMat.uniforms.uTime.value = t;
    nodeMat.uniforms.uPixelRatio.value = pr;
    pulseMat.uniforms.uPixelRatio.value = pr;

    const geo = pulses;
    const attr = geo.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < pulseCount; i++) {
      // Each pulse runs its own arc at its own pace and phase.
      const speed = 0.11 + (i % 5) * 0.02;
      const u = (t * speed + i * 0.137) % 1;
      const pt = curves[i].getPoint(u);
      arr[i * 3] = pt.x;
      arr[i * 3 + 1] = pt.y;
      arr[i * 3 + 2] = pt.z;
    }
    attr.needsUpdate = true;
  });

  return (
    <group>
      <lineSegments geometry={rings} material={ringMat} />
      <points geometry={dots} material={dotMat} />
      <points geometry={nodes} material={nodeMat} />
      <points geometry={pulses} material={pulseMat} />
    </group>
  );
}

/* --------------------------------------------------------------- camera rig */
function Rig({ group }: { group: React.RefObject<THREE.Group | null> }) {
  const { camera, size } = useThree();
  const pos = useRef(new THREE.Vector3(3.2, 0.5, -2.3));
  const look = useRef(new THREE.Vector3(0, 0, 0));
  const fov = useRef(34);
  const aspect = useRef(1.6);

  useFrame((state, delta) => {
    const d = Math.min(0.05, delta);
    const n = STATIONS.length - 1;

    // Anchor the choreography to the sections themselves. Fractional position
    // `f` is "which station the viewport centre is inside"; station i holds
    // through the first half of its section, then eases into i+1, so every
    // section gets its designed composition regardless of how tall it is.
    const spans = scroll.spans;
    let f: number;
    if (spans.length >= 2) {
      const centre = scroll.y + size.height * 0.5;
      let i = 0;
      for (let k = 0; k < spans.length; k++) if (centre >= spans[k].top) i = k;
      i = Math.min(i, n - 1);
      const frac = clamp01((centre - spans[i].top) / Math.max(1, spans[i].height));
      f = Math.min(n, i + smooth01(clamp01((frac - 0.5) * 2)));
    } else {
      f = clamp01(scroll.progress) * n;
    }

    const i = Math.min(n - 1, Math.floor(f));
    const local = smooth01(f - i);
    const a = STATIONS[i];
    const b = STATIONS[i + 1];

    // Ease the measured aspect so a resize never snaps the framing.
    aspect.current += (size.width / size.height - aspect.current) * 0.12;
    const fa = frameStation(a, aspect.current);
    const fb = frameStation(b, aspect.current);

    const r = THREE.MathUtils.lerp(fa.r, fb.r, local);
    const phi = THREE.MathUtils.lerp(a.phi, b.phi, local);
    const panX = THREE.MathUtils.lerp(fa.panX, fb.panX, local);
    const panY = THREE.MathUtils.lerp(fa.panY, fb.panY, local);
    const targetFov =
      THREE.MathUtils.lerp(fa.fov, fb.fov, local) + scroll.velocity * 2.2;

    // Continuous slow orbit so the planet is never static between sections.
    const t = state.clock.elapsedTime;
    const theta =
      THREE.MathUtils.lerp(a.theta, b.theta, local) +
      t * 0.02 +
      pointer.x * 0.16;
    const ph = THREE.MathUtils.clamp(phi - pointer.y * 0.07, 0.5, 2.45);

    _target.set(
      r * Math.sin(ph) * Math.cos(theta),
      r * Math.cos(ph),
      r * Math.sin(ph) * Math.sin(theta),
    );

    // Aim slightly off-centre so the planet sits where the layout wants it.
    _dir.copy(_target).normalize().negate();
    _right.crossVectors(_dir, WORLD_UP).normalize();
    _up.crossVectors(_right, _dir).normalize();
    _look
      .copy(_right)
      .multiplyScalar(-panX)
      .addScaledVector(_up, -panY);

    const damp = 1 - Math.pow(0.0016, d);
    pos.current.lerp(_target, damp);
    look.current.lerp(_look, damp);
    fov.current = THREE.MathUtils.lerp(fov.current, targetFov, damp * 0.8);

    camera.position.copy(pos.current);
    camera.lookAt(look.current);
    const pc = camera as THREE.PerspectiveCamera;
    if (Math.abs(pc.fov - fov.current) > 0.01) {
      pc.fov = fov.current;
      pc.updateProjectionMatrix();
    }

    if (group.current) {
      group.current.rotation.y += d * 0.022 + Math.abs(scroll.velocity) * d * 0.14;
      group.current.rotation.x = 0.18 + Math.sin(t * 0.1) * 0.015;
    }
  });

  return null;
}
