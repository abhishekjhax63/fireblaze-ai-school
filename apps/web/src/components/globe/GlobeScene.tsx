"use client";

import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadGlobeTextures, type GlobeTextures } from "@/lib/globe-textures";
import { sampleEarth } from "@/lib/environment";
import { pointer, scroll, type Quality } from "@/lib/scene-store";
import { GLOBE_RADIUS } from "./geo";
import ConnectionNetwork from "./ConnectionNetwork";
import { STATIONS, frameStation, smooth01 } from "./camera-path";
import {
  atmoFragment,
  atmoVertex,
  cloudFragment,
  earthFragment,
  earthVertex,
  starFragment,
  starVertex,
} from "./shaders";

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
 * camera travels around a photoreal planet: the NASA Blue Marble surface, lit
 * by a single sun whose direction rides the scroll so the visible face moves
 * from full daylight through sunset into a real night side and back out into
 * sunrise. City lights come up on the dark side, an independent cloud deck
 * drifts above the surface, the ocean carries a specular glint, the limb is a
 * thin blue scattering rim, and the star field fades in as the environment
 * darkens. Nothing here is recoloured — the continents stay photographic.
 */
export default function GlobeScene({ quality }: { quality: Quality }) {
  const [tex, setTex] = useState<GlobeTextures | null>(null);
  const globe = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const sunRef = useRef(new THREE.Vector3(1, 0.28, -0.5));

  useEffect(() => {
    let alive = true;
    loadGlobeTextures(quality).then((t) => {
      if (alive) setTex(t);
    });
    return () => {
      alive = false;
    };
  }, [quality]);

  const seg = quality === "low" ? 64 : 144;

  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthVertex,
        fragmentShader: earthFragment,
        uniforms: {
          uColor: { value: null },
          uWater: { value: null },
          uClouds: { value: null },
          uLights: { value: null },
          uCloudRot: { value: 0 },
          uShadow: { value: quality === "high" ? 1 : 0 },
          uSun: { value: sunRef.current.clone() },
          uNightMix: { value: 0 },
          uSunWarm: { value: 0.2 },
          uAtmo: { value: 0.4 },
          uAtmoColor: { value: new THREE.Color("#7eb0ff") },
          // Brand transformation + the Fireblaze Earth palette.
          uBrand: { value: 0 },
          uOcean: { value: new THREE.Color("#e54b1d") },
          uOceanShadow: { value: new THREE.Color("#a92b12") },
          uOceanHi: { value: new THREE.Color("#ff7945") },
          uLand: { value: new THREE.Color("#fff0d5") },
          uLandShadow: { value: new THREE.Color("#d8c3a6") },
          uBrandAtmo: { value: new THREE.Color("#ffe3bc") },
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
          uSunWarm: { value: 0.2 },
          uOpacity: { value: quality === "low" ? 0.0 : 0.42 },
          uBrand: { value: 0 },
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
          uColor: { value: new THREE.Color("#7eb0ff") },
          uSun: { value: sunRef.current.clone() },
          uSunWarm: { value: 0.2 },
          uIntensity: { value: 0.5 },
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
    earthMat.uniforms.uColor.value = tex.color;
    earthMat.uniforms.uWater.value = tex.water;
    earthMat.uniforms.uClouds.value = tex.clouds;
    earthMat.uniforms.uLights.value = tex.lights;
    earthMat.needsUpdate = true;
    cloudMat.uniforms.uMap.value = tex.clouds;
    cloudMat.needsUpdate = true;
  }, [tex, earthMat, cloudMat]);

  useFrame((state) => {
    const p = clamp01(scroll.progress);
    const e = sampleEarth(p);

    // The sun arcs *relative to the camera*, so the terminator always lands
    // where the section's composition can afford it however far the camera has
    // travelled around the planet. Because it is a real light direction rather
    // than a fade, the visible face genuinely rolls from full daylight (sweep
    // 0) through sunset into a true night side (sweep 0.5) and back out — which
    // is what lets the city lights and the star field appear at all.
    const a = e.sweep * Math.PI;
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
    earthMat.uniforms.uBrand.value = e.brand;
    earthMat.uniforms.uAtmo.value = 0.26 + 0.44 * (1 - e.night * 0.65);
    (earthMat.uniforms.uAtmoColor.value as THREE.Color).setRGB(
      e.atmo[0] / 255,
      e.atmo[1] / 255,
      e.atmo[2] / 255,
      THREE.SRGBColorSpace,
    );

    (cloudMat.uniforms.uSun.value as THREE.Vector3).copy(sun);
    cloudMat.uniforms.uSunWarm.value = e.warm;
    cloudMat.uniforms.uBrand.value = e.brand;

    (atmoMat.uniforms.uSun.value as THREE.Vector3).copy(sun);
    atmoMat.uniforms.uSunWarm.value = e.warm;
    // The scattering limb warms from sky blue to the brand's peach as the
    // planet transforms, so the halo belongs to the same surface as the globe.
    const ba = e.brand;
    (atmoMat.uniforms.uColor.value as THREE.Color).setRGB(
      (e.atmo[0] * (1 - ba) + 255 * ba) / 255,
      (e.atmo[1] * (1 - ba) + 227 * ba) / 255,
      (e.atmo[2] * (1 - ba) + 188 * ba) / 255,
      THREE.SRGBColorSpace,
    );
    atmoMat.uniforms.uIntensity.value = 0.5 * e.rim;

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
      <StarField quality={quality} />

      <Rig group={globe} />

      <group ref={globe} rotation={[0.18, -0.6, 0]}>
        <mesh material={earthMat}>
          <sphereGeometry args={[GLOBE_RADIUS, seg, seg]} />
        </mesh>

        {quality === "high" && (
          <CloudShell ref={cloudRef} material={cloudMat} seg={seg} />
        )}

        {/* The connection network rides with the planet, so it rotates with it
            and is occluded by it exactly as the surface is. */}
        <ConnectionNetwork quality={quality} />
      </group>

      {/* A hairline of atmosphere: 1.2% larger than the surface, so the limb
          is a thin rim of scattered light rather than a large halo around the
          planet. */}
      <mesh material={atmoMat} scale={1.012}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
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

/* ------------------------------------------------------------------ stars */

/**
 * The star field that becomes the planet's backdrop at night.
 *
 * A distant shell of size-attenuated points — real stars are pinpricks, not
 * glowing discs. Its opacity is driven by the environment timeline, so it fades
 * up as the scene's exposure drops and is invisible in daylight, exactly as an
 * orbital camera would see it.
 */
function StarField({ quality }: { quality: Quality }) {
  const { gl } = useThree();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starVertex,
        fragmentShader: starFragment,
        uniforms: {
          uPixelRatio: { value: 1 },
          uSize: { value: quality === "low" ? 2.4 : 3.0 },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [quality],
  );

  const geo = useMemo(() => {
    const count = quality === "low" ? 900 : 2200;
    const R = 40;
    const pos = new Float32Array(count * 3);
    const mag = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Uniformly distributed over a sphere.
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      pos[i * 3] = R * s * Math.cos(theta);
      pos[i * 3 + 1] = R * u;
      pos[i * 3 + 2] = R * s * Math.sin(theta);
      // Most stars are faint; a few carry real magnitude.
      mag[i] = 0.55 + Math.pow(Math.random(), 3) * 0.7;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aMag", new THREE.BufferAttribute(mag, 1));
    return g;
  }, [quality]);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(() => {
    mat.uniforms.uPixelRatio.value = gl.getPixelRatio();
    mat.uniforms.uOpacity.value = sampleEarth(clamp01(scroll.progress)).stars;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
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
