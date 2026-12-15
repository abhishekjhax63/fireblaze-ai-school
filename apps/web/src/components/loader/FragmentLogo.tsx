"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LOGO_BOX, segmentOffsets } from "@/lib/brand";
import {
  loadGlobeTextures,
  peekGlobeTextures,
  type GlobeTextures,
} from "@/lib/globe-textures";
import {
  atmoFragment,
  atmoVertex,
  earthFragment,
  earthVertex,
} from "@/components/globe/shaders";

/**
 * Animation channels shared between the GSAP timeline in <IntroLoader /> and
 * the render loop here. All values are 0..1.
 */
export type LoaderAnim = {
  /** Master clock. */
  t: number;
  /** Stage 1 — a glowing energy point appears at the centre. */
  ignition: number;
  /** Stage 2 — the five logo segments fly in from depth and assemble. */
  assembly: number;
  /** Stage 3 — an orange energy wave travels through the assembled mark. */
  energy: number;
  /** Stage 4 — segments lock, a precision light sweep crosses the mark. */
  lock: number;
  /** Stage 5 — the camera pushes through the mark into the site. */
  portal: number;
};

const U = 1 / 50; // logo units → world units (the mark spans 2.4 world units)
const DEPTH = 0.34;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Deterministic scatter origin per segment, so the flight is stable across runs. */
function scatterFor(i: number) {
  const ax = ((i * 2.399) % 1) * 2 - 1;
  const ay = ((i * 3.717) % 1) * 2 - 1;
  const az = ((i * 1.618) % 1) * 2 - 1;
  return {
    x: ax * 5.2,
    y: ay * 3.6,
    z: -7.5 - (i % 3) * 2.2,
    rx: ay * 2.6,
    ry: ax * 2.2,
    rz: az * 1.8,
  };
}

/**
 * Stage 5 · the ivory-and-orange Earth reveal.
 *
 * As the camera pushes through the negative space of the assembled mark, the
 * same stylised planet the site is built around swells into frame behind it —
 * luminous ivory continents over warm orange oceans, drawn with the globe's
 * own recolour shader so the crossover into the hero is continuous rather than
 * a cut. It is deliberately *not* a photographic blue NASA Earth.
 */
function RevealEarth({ anim }: { anim: RefObject<LoaderAnim> }) {
  const [tex, setTex] = useState<GlobeTextures | null>(
    peekGlobeTextures() ?? null,
  );
  const group = useRef<THREE.Group>(null);
  const earth = useRef<THREE.Mesh>(null);
  const atmo = useRef<THREE.Mesh>(null);
  const sun = useMemo(() => new THREE.Vector3(0.72, 0.34, 0.6).normalize(), []);

  useEffect(() => {
    let alive = true;
    loadGlobeTextures()
      .then((t) => {
        if (alive) setTex(t);
      })
      .catch(() => {
        /* the shader still renders the palette without the maps */
      });
    return () => {
      alive = false;
    };
  }, []);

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
          uShadow: { value: 1 },
          uSun: { value: sun.clone() },
          uNightMix: { value: 0 },
          uSunWarm: { value: 0.42 },
          uAtmo: { value: 0.9 },
          uAtmoColor: { value: new THREE.Color("#ff9858") },
          uRelief: { value: 0.7 },
        },
      }),
    [sun],
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmoVertex,
        fragmentShader: atmoFragment,
        uniforms: {
          uColor: { value: new THREE.Color("#ff9858") },
          uSun: { value: sun.clone() },
          uIntensity: { value: 0.9 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [sun],
  );

  useEffect(() => {
    if (!tex) return;
    tex.spec.colorSpace = THREE.NoColorSpace;
    tex.normal.colorSpace = THREE.NoColorSpace;
    earthMat.uniforms.uColor.value = tex.color;
    earthMat.uniforms.uSpec.value = tex.spec;
    earthMat.uniforms.uNormal.value = tex.normal;
    earthMat.uniforms.uClouds.value = tex.clouds;
    earthMat.needsUpdate = true;
  }, [tex, earthMat]);

  useFrame((_, delta) => {
    const a = anim.current;
    if (!a) return;
    const reveal = clamp01((a.portal - 0.1) / 0.45);

    if (group.current) {
      group.current.visible = reveal > 0.001;
      // The planet swells into frame as the camera pushes through the mark.
      group.current.scale.setScalar(0.42 + reveal * 0.58);
    }
    if (earth.current) earth.current.rotation.y += delta * 0.06;
    if (atmo.current && earth.current) {
      atmo.current.rotation.y = earth.current.rotation.y;
    }
  });

  return (
    <group ref={group} position={[0.9, -3.1, -14]} visible={false}>
      <mesh ref={earth} rotation={[0.16, 2.4, 0.1]} material={earthMat}>
        <sphereGeometry args={[5, 96, 96]} />
      </mesh>
      <mesh ref={atmo} scale={1.02} material={atmoMat}>
        <sphereGeometry args={[5, 64, 64]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------- particles */

const particleVertex = /* glsl */ `
  attribute vec3 aStart;
  attribute vec3 aTarget;
  attribute float aDelay;
  attribute float aSize;
  attribute float aSeed;

  uniform float uProgress;
  uniform float uOpacity;
  uniform float uPixelRatio;
  uniform float uTime;

  varying float vAlpha;

  void main() {
    // Each ember has its own arrival window, so the mark condenses out of the
    // cloud rather than snapping into place.
    float p = clamp((uProgress - aDelay * 0.45) / (1.0 - aDelay * 0.45), 0.0, 1.0);
    float e = 1.0 - pow(1.0 - p, 3.0);

    vec3 pos = mix(aStart, aTarget, e);

    // A residual drift while the ember is still in flight.
    float flight = 1.0 - e;
    pos.x += sin(uTime * 1.6 + aSeed * 6.283) * 0.3 * flight;
    pos.y += cos(uTime * 1.25 + aSeed * 6.283) * 0.3 * flight;
    pos.z += sin(uTime * 0.9 + aSeed * 3.1) * 0.22 * flight;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (34.0 / max(0.001, -mv.z));
    vAlpha = uOpacity * (0.18 + 0.82 * e);
  }
`;

const particleFragment = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float core = smoothstep(0.5, 0.0, r);
    vec3 col = mix(vec3(1.0, 0.4, 0.14), vec3(1.0, 0.74, 0.44), core * core);
    gl_FragColor = vec4(pow(col, vec3(0.4545)), core * core * vAlpha);
  }
`;

/**
 * Stage 1 → 2 · the ember cloud.
 *
 * Thousands of tiny orange points start scattered through the dark, drift, and
 * condense into the exact geometry of the supplied Fireblaze mark. The mark's
 * own extruded segments then resolve out of the same space, so the logo is
 * literally assembled from the particles rather than faded in beside them.
 */
function Particles({
  anim,
  segs,
  count,
}: {
  anim: RefObject<LoaderAnim>;
  segs: { x: number; y: number; w: number; h: number }[];
  count: number;
}) {
  const points = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    let seed = 9781;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Pick a segment in proportion to its area, so dense parts of the mark get
    // proportionally more embers.
    const areas = segs.map((s) => s.w * s.h);
    const total = areas.reduce((a, b) => a + b, 0) || 1;
    const cum: number[] = [];
    let acc = 0;
    for (const a of areas) cum.push((acc += a / total));

    const position = new Float32Array(count * 3);
    const aStart = new Float32Array(count * 3);
    const aTarget = new Float32Array(count * 3);
    const aDelay = new Float32Array(count);
    const aSize = new Float32Array(count);
    const aSeed = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = rnd();
      let si = 0;
      while (si < cum.length - 1 && r > cum[si]) si++;
      const s = segs[si];

      aTarget[i * 3] = (s.x + rnd() * s.w) * U;
      aTarget[i * 3 + 1] = -(s.y + rnd() * s.h) * U;
      aTarget[i * 3 + 2] = (rnd() - 0.5) * DEPTH;

      const u = rnd() * 2 - 1;
      const th = rnd() * Math.PI * 2;
      const rr = 6 + rnd() * 5.5;
      const sq = Math.sqrt(Math.max(0, 1 - u * u));
      aStart[i * 3] = rr * sq * Math.cos(th);
      aStart[i * 3 + 1] = rr * u * 0.72;
      aStart[i * 3 + 2] = -3 - rnd() * 9;

      position[i * 3] = aStart[i * 3];
      position[i * 3 + 1] = aStart[i * 3 + 1];
      position[i * 3 + 2] = aStart[i * 3 + 2];

      aDelay[i] = rnd();
      aSize[i] = 0.5 + rnd() * 1.7;
      aSeed[i] = rnd();
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("aStart", new THREE.BufferAttribute(aStart, 3));
    g.setAttribute("aTarget", new THREE.BufferAttribute(aTarget, 3));
    g.setAttribute("aDelay", new THREE.BufferAttribute(aDelay, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(aSeed, 1));
    return g;
  }, [segs, count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: 1 },
      uTime: { value: 0 },
    }),
    [],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );

  useEffect(() => () => material.dispose(), [material]);

  const { gl } = useThree();

  useFrame((state) => {
    const a = anim.current;
    if (!a) return;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uPixelRatio.value = gl.getPixelRatio();
    uniforms.uProgress.value = a.assembly;
    // Hand over to the solid mark, then dissolve with it through the portal.
    const handover = clamp01((a.assembly - 0.72) / 0.28);
    const dissolve = 1 - clamp01((a.portal - 0.4) / 0.6);
    uniforms.uOpacity.value = clamp01(a.ignition * 1.5) * (1 - handover * 0.62) * dissolve;
    if (points.current) points.current.visible = uniforms.uOpacity.value > 0.002;
  });

  return (
    <points
      ref={points}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  );
}

export default function FragmentLogo({ anim }: { anim: RefObject<LoaderAnim> }) {
  const group = useRef<THREE.Group>(null);
  const segs = useMemo(() => segmentOffsets(), []);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const sweep = useRef<THREE.Mesh>(null);
  const ignition = useRef<THREE.Mesh>(null);
  const coreLight = useRef<THREE.PointLight>(null);
  const { camera, size } = useThree();

  /**
   * Responsive framing: the mark occupies ~46% of the viewport's shorter
   * dimension, so it never overflows on a narrow phone and never looks lost on
   * a 4K display. Computed from the starting camera distance so the portal
   * push-in can't feed back into it.
   */
  const fit = useMemo(() => {
    const z0 = 6.4;
    const fovRad = (38 * Math.PI) / 180;
    const visibleHeight = 2 * z0 * Math.tan(fovRad / 2);
    const aspect = size.width / Math.max(1, size.height);
    const visibleWidth = visibleHeight * aspect;
    return (Math.min(visibleWidth, visibleHeight) * 0.46) / (LOGO_BOX * U);
  }, [size.width, size.height]);

  const starts = useMemo(() => segs.map((_, i) => scatterFor(i)), [segs]);
  const finals = useMemo(
    () => segs.map((s) => ({ x: s.cx * U, y: -s.cy * U })),
    [segs],
  );

  useFrame(() => {
    const a = anim.current;
    if (!a) return;

    const g = group.current;
    if (!g) return;

    /* ------------------------------------------------ stage 1 · ignition */
    const ig = a.ignition;
    if (ignition.current) {
      const s = easeOutCubic(clamp01(ig * 1.6)) * (1 - clamp01((a.assembly - 0.6) * 2.5) * 0.85);
      ignition.current.scale.setScalar(Math.max(0.0001, s * 0.42));
      const m = ignition.current.material as THREE.MeshBasicMaterial;
      m.opacity = clamp01(ig * 1.4) * (1 - clamp01((a.assembly - 0.75) * 4));
    }
    if (coreLight.current) {
      coreLight.current.intensity =
        ig * 26 * (1 - clamp01((a.lock - 0.2) * 1.4)) + a.lock * 8;
    }

    /* ------------------------------------------------ stage 2 · assembly */
    segs.forEach((seg, i) => {
      const mesh = meshes.current[i];
      const mat = mats.current[i];
      if (!mesh || !mat) return;

      // staggered arrival
      const start = i * 0.115;
      const p = clamp01((a.assembly - start) / (1 - start * 0.55));
      const e = easeOutCubic(p);

      const from = starts[i];
      const to = finals[i];

      mesh.position.set(
        THREE.MathUtils.lerp(from.x, to.x, e),
        THREE.MathUtils.lerp(from.y, to.y, e),
        THREE.MathUtils.lerp(from.z, 0, e * e),
      );
      mesh.rotation.set(
        THREE.MathUtils.lerp(from.rx, 0, e),
        THREE.MathUtils.lerp(from.ry, 0, e),
        THREE.MathUtils.lerp(from.rz, 0, e),
      );

      const scl = 0.55 + e * 0.45;
      mesh.scale.setScalar(scl);

      mat.opacity = clamp01(ig * 1.2) * (0.15 + e * 0.85);

      /* ------------------------------------- stage 3 · travelling energy */
      // a wave sweeps left→right through the mark
      const wave = -1.7 + a.energy * 3.9;
      const d = Math.abs(to.x - wave);
      const hit = Math.max(0, 1 - d / 0.62);
      const pulse = hit * hit * (1 - clamp01((a.lock - 0.15) * 1.2));

      /* ------------------------------------------------ stage 4 · lock */
      const lockGlow = a.lock * 0.55;

      mat.emissiveIntensity = pulse * 2.6 + lockGlow;

      // heat tint while the wave passes
      mat.color.setRGB(
        THREE.MathUtils.lerp(1, 1, pulse),
        THREE.MathUtils.lerp(0.961, 0.42, pulse * 0.85),
        THREE.MathUtils.lerp(0.933, 0.2, pulse * 0.9),
      );

      // a hair of heat wobble on arrival
      const wob = Math.sin(a.t * 22 + i) * 0.008 * (1 - e);
      mesh.position.y += wob;
    });

    /* ------------------------------------ stage 4 · precision light sweep */
    if (sweep.current) {
      const s = clamp01((a.lock - 0.35) / 0.65);
      sweep.current.position.x = THREE.MathUtils.lerp(-2.6, 2.6, easeInOutCubic(s));
      const m = sweep.current.material as THREE.MeshBasicMaterial;
      m.opacity = clamp01(a.lock * 2) * (1 - Math.abs(s - 0.5) * 0.9) * 0.85;
    }

    /* --------------------------------------------- stage 5 · cinematic portal */
    const portal = a.portal;
    const scale = fit * (1 + Math.pow(portal, 2.2) * 30);
    g.scale.setScalar(scale);
    g.position.z = portal * 3.4;
    g.rotation.z = portal * 0.06;

    // warm up as we pass through, then dissolve the mark so the Earth behind
    // it is revealed through the negative space rather than blocked
    const dissolve = 1 - clamp01((portal - 0.4) / 0.6);
    mats.current.forEach((mat) => {
      if (!mat) return;
      mat.emissiveIntensity += portal * 1.6;
      mat.opacity *= dissolve;
    });
    if (sweep.current) {
      const m = sweep.current.material as THREE.MeshBasicMaterial;
      m.opacity *= dissolve;
    }

    // camera push — tighten FOV and move forward
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.z = 6.4 - Math.pow(portal, 1.5) * 4.5;
    cam.position.x = Math.sin(a.t * 0.4) * 0.06 * (1 - portal);
    cam.position.y = Math.cos(a.t * 0.33) * 0.05 * (1 - portal);
    const targetFov = 38 - portal * 10;
    if (Math.abs(cam.fov - targetFov) > 0.01) {
      cam.fov = targetFov;
      cam.updateProjectionMatrix();
    }
  });

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 5, 6]} intensity={1.5} color="#fff5ee" />
      <directionalLight position={[-5, -2, -4]} intensity={0.7} color="#ff591f" />
      <pointLight ref={coreLight} position={[0, 0, 0.6]} color="#ff852b" intensity={0} distance={14} />

      {/* Stage 5 — the sunlit Earth revealed through the mark's negative space */}
      <RevealEarth anim={anim} />

      {/* Stage 1 — the ignition point */}
      <mesh ref={ignition} scale={0.0001}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#ffd9b8" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      <group ref={group}>
        {/* Stage 1 → 2 — the ember cloud the mark condenses out of */}
        <Particles anim={anim} segs={segs} count={2600} />

        {segs.map((seg, i) => (
          <mesh
            key={i}
            ref={(el) => {
              meshes.current[i] = el;
            }}
            castShadow
          >
            <boxGeometry args={[seg.w * U, seg.h * U, DEPTH]} />
            <meshPhysicalMaterial
              ref={(el) => {
                mats.current[i] = el as THREE.MeshPhysicalMaterial | null;
              }}
              color="#fff5ee"
              metalness={0.52}
              roughness={0.26}
              clearcoat={1}
              clearcoatRoughness={0.14}
              emissive="#ff591f"
              emissiveIntensity={0}
              transparent
              opacity={0}
              envMapIntensity={0.9}
            />
          </mesh>
        ))}

        {/* Stage 4 — light sweep plane */}
        <mesh ref={sweep} position={[-2.6, 0, DEPTH * 0.9]}>
          <planeGeometry args={[0.5, 3.4]} />
          <meshBasicMaterial
            color="#ffe6d2"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </>
  );
}
