"use client";

import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadGlobeTextures, type GlobeTextures } from "@/lib/globe-textures";
import { sampleEarth } from "@/lib/environment";
import { pointer, scroll, type Quality } from "@/lib/scene-store";
import { GLOBE_RADIUS, HQ, latLonToVec3 } from "./geo";
import { STATIONS, frameStation, smooth01 } from "./camera-path";
import {
  atmoFragment,
  atmoVertex,
  cloudFragment,
  earthFragment,
  earthVertex,
  starsFragment,
  starsVertex,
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
 * camera travels around a photorealistic planet — day/night terminator, real
 * city lights, independent cloud shell, atmospheric limb and a star field that
 * only emerges once the environment has darkened.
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
          uNight: { value: null },
          uNormal: { value: null },
          uClouds: { value: null },
          uCloudRot: { value: 0 },
          uShadow: { value: quality === "high" ? 1 : 0 },
          uSun: { value: sunRef.current.clone() },
          uNightMix: { value: 0 },
          uSunWarm: { value: 0 },
          uAtmo: { value: 0.9 },
          uAtmoColor: { value: new THREE.Color("#4d8ede") },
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
          uColor: { value: new THREE.Color("#5aa0f0") },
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
    earthMat.uniforms.uNight.value = tex.night;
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
    // is looking at is fully lit, at 0.5 it is fully dark, and it swings back
    // around for the closing sunrise. Expressing the light in the camera's own
    // frame is what keeps the terminator where the layout can afford it, no
    // matter how far the camera has travelled around the planet.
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

  const hqPos = useMemo(
    () => latLonToVec3(HQ.lat, HQ.lon).normalize().multiplyScalar(GLOBE_RADIUS * 1.01),
    [],
  );
  const hqQuat = useMemo(() => {
    const dir = latLonToVec3(HQ.lat, HQ.lon).normalize();
    return new THREE.Quaternion().setFromUnitVectors(Z_AXIS, dir);
  }, []);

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

        <Marker position={hqPos} quaternion={hqQuat} />
      </group>

      {/* A hairline of atmosphere: 2.2% larger than the surface, so the limb
          is a thin rim of scattered light rather than a blue halo around the
          planet. */}
      <mesh material={atmoMat} scale={1.022}>
        <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
      </mesh>

      {quality === "high" && <Stars />}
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

/* ------------------------------------------------------------------ marker */
/**
 * The Nagpur HQ marker: a single point of light sitting on the surface. No
 * expanding rings and no connecting arcs — the planet is left clean so it reads
 * as orbital photography rather than a network diagram.
 */
function Marker({
  position,
  quaternion,
}: {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
}) {
  return (
    <group position={position} quaternion={quaternion}>
      <mesh>
        <sphereGeometry args={[0.011, 16, 16]} />
        <meshBasicMaterial color="#fff5ee" />
      </mesh>
      <mesh scale={0.05}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial
          color="#ff852b"
          transparent
          opacity={0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------- stars */
function Stars() {
  const { gl } = useThree();

  const geometry = useMemo(() => {
    const count = 1600;
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const r = 42 + Math.random() * 26;
      const s = Math.sqrt(1 - u * u);
      pos[i * 3] = r * s * Math.cos(th);
      pos[i * 3 + 1] = r * u;
      pos[i * 3 + 2] = r * s * Math.sin(th);
      size[i] = 0.5 + Math.random() * 1.7;
      phase[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    return g;
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starsVertex,
        fragmentShader: starsFragment,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
    material.uniforms.uOpacity.value =
      sampleEarth(clamp01(scroll.progress)).stars * 0.95;
  });

  return <points geometry={geometry} material={material} />;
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
