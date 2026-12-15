"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LOGO_BOX, segmentOffsets } from "@/lib/brand";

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

    // warm up as we pass through
    mats.current.forEach((mat) => {
      if (!mat) return;
      mat.emissiveIntensity += portal * 1.6;
    });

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

      {/* Stage 1 — the ignition point */}
      <mesh ref={ignition} scale={0.0001}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#ffd9b8" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      <group ref={group}>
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
