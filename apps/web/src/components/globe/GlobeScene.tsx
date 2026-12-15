"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { loadGlobeTextures, type GlobeTextures } from "@/lib/globe-textures";
import { pointer, scroll, type Quality } from "@/lib/scene-store";
import { GLOBE_RADIUS, HQ, NODES, arcPoints, latLonToVec3 } from "./geo";
import { STATIONS, smooth01 } from "./camera-path";
import { atmoFragment, atmoVertex, earthFragment, earthVertex } from "./shaders";

const Z_AXIS = new THREE.Vector3(0, 0, 1);
const _target = new THREE.Vector3();
const _look = new THREE.Vector3();

/**
 * The persistent Fireblaze globe.
 *
 * Mounted once for the whole site. It is never unmounted between sections —
 * the camera travels around it as the page scrolls (see camera-path.ts), so
 * the planet stays continuously in the frame.
 */
export default function GlobeScene({ quality }: { quality: Quality }) {
  const [tex, setTex] = useState<GlobeTextures | null>(null);
  const globe = useRef<THREE.Group>(null);

  useEffect(() => {
    let alive = true;
    loadGlobeTextures().then((t) => {
      if (alive) setTex(t);
    });
    return () => {
      alive = false;
    };
  }, []);

  const seg = quality === "low" ? 48 : 96;

  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthVertex,
        fragmentShader: earthFragment,
        uniforms: {
          uColor: { value: null },
          uSpec: { value: null },
          uNight: { value: null },
          uSun: { value: new THREE.Vector3(1, 0.55, 0.9) },
          uDeep: { value: new THREE.Color("#160d0a") },
          uOcean: { value: new THREE.Color("#6d1c10") },
          uLand: { value: new THREE.Color("#d9662a") },
          uHigh: { value: new THREE.Color("#ffd5bc") },
          uFire: { value: new THREE.Color("#ff852b") },
          uNightMix: { value: 1 },
          uTime: { value: 0 },
        },
      }),
    [],
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmoVertex,
        fragmentShader: atmoFragment,
        uniforms: {
          uColor: { value: new THREE.Color("#ff6a24") },
          uIntensity: { value: 0.85 },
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
    // The specular map is data, not colour — keep it out of sRGB decoding.
    tex.spec.colorSpace = THREE.NoColorSpace;
    earthMat.uniforms.uColor.value = tex.color;
    earthMat.uniforms.uSpec.value = tex.spec;
    earthMat.uniforms.uNight.value = tex.night;
    earthMat.needsUpdate = true;
  }, [tex, earthMat]);

  useFrame((state) => {
    earthMat.uniforms.uTime.value = state.clock.elapsedTime;
    const a = state.clock.elapsedTime * 0.035;
    (earthMat.uniforms.uSun.value as THREE.Vector3)
      .set(Math.cos(a), 0.55, Math.sin(a))
      .normalize();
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

        {quality === "high" && <CloudShell tex={tex} />}

        {/* Latitude / longitude graticule — a precision instrument, not a toy */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS * 1.002, 36, 24]} />
          <meshBasicMaterial
            wireframe
            color="#ffd5bc"
            transparent
            opacity={0.055}
            depthWrite={false}
          />
        </mesh>

        <Marker position={hqPos} quaternion={hqQuat} />

        {NODES.map((n) => (
          <Connection key={n.label} to={n} />
        ))}
      </group>

      <mesh material={atmoMat} scale={1.17}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ clouds */
function CloudShell({ tex }: { tex: GlobeTextures }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += Math.min(0.05, delta) * 0.02;
  });
  return (
    <mesh ref={ref} scale={1.012}>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      <meshBasicMaterial
        map={tex.clouds}
        color="#ffd9c2"
        transparent
        opacity={0.16}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ marker */
function Marker({
  position,
  quaternion,
}: {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
}) {
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = (phase: number, ref: React.RefObject<THREE.Mesh | null>) => {
      const m = ref.current;
      if (!m) return;
      const k = ((t + phase) % 2.6) / 2.6;
      m.scale.setScalar(0.02 + k * 0.095);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.75;
    };
    pulse(0, ringA);
    pulse(1.3, ringB);
  });

  return (
    <group position={position} quaternion={quaternion}>
      <mesh>
        <sphereGeometry args={[0.026, 16, 16]} />
        <meshBasicMaterial
          color="#ff852b"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.011, 16, 16]} />
        <meshBasicMaterial color="#fff5ee" />
      </mesh>
      <mesh ref={ringA}>
        <ringGeometry args={[0.86, 1, 48]} />
        <meshBasicMaterial
          color="#ff852b"
          side={THREE.DoubleSide}
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ringB}>
        <ringGeometry args={[0.86, 1, 48]} />
        <meshBasicMaterial
          color="#d92e19"
          side={THREE.DoubleSide}
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------- connection */
function Connection({ to }: { to: { lat: number; lon: number } }) {
  const points = useMemo(() => arcPoints(HQ, to), [to]);
  return (
    <Line
      points={points}
      color="#ffb37a"
      lineWidth={1}
      transparent
      opacity={0.4}
    />
  );
}

/* --------------------------------------------------------------- camera rig */
function Rig({ group }: { group: React.RefObject<THREE.Group | null> }) {
  const { camera } = useThree();
  const pos = useRef(new THREE.Vector3(0, 0.7, 3.15));
  const look = useRef(new THREE.Vector3(0, 0.1, 0));
  const fov = useRef(38);

  useFrame((state, delta) => {
    const d = Math.min(0.05, delta);
    const n = STATIONS.length - 1;
    const f = Math.min(1, Math.max(0, scroll.progress)) * n;
    const i = Math.min(n - 1, Math.floor(f));
    const local = smooth01(f - i);
    const a = STATIONS[i];
    const b = STATIONS[i + 1];

    const r = THREE.MathUtils.lerp(a.r, b.r, local);
    const phi = THREE.MathUtils.lerp(a.phi, b.phi, local);
    const lookY = THREE.MathUtils.lerp(a.lookY, b.lookY, local);
    const targetFov =
      THREE.MathUtils.lerp(a.fov, b.fov, local) + scroll.velocity * 3.5;

    // Continuous slow orbit so the planet is never static between sections.
    const t = state.clock.elapsedTime;
    const theta =
      THREE.MathUtils.lerp(a.theta, b.theta, local) +
      t * 0.03 +
      pointer.x * 0.14;
    const ph = THREE.MathUtils.clamp(phi - pointer.y * 0.08, 0.5, 2.45);

    _target.set(
      r * Math.sin(ph) * Math.cos(theta),
      r * Math.cos(ph),
      r * Math.sin(ph) * Math.sin(theta),
    );
    _look.set(0, lookY, 0);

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
      group.current.rotation.y += d * 0.03 + Math.abs(scroll.velocity) * d * 0.18;
      group.current.rotation.x = 0.18 + Math.sin(t * 0.12) * 0.02;
    }
  });

  return null;
}
