"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadGlobeTextures, type GlobeTextures } from "@/lib/globe-textures";
import { sampleEarth } from "@/lib/environment";
import { pointer, scroll, brand, perf, qualityRank, type Quality } from "@/lib/scene-store";
import { GLOBE_RADIUS } from "./geo";
import { SCENES, brandTransition, frameStation, sceneFraction } from "./camera-path";
import ConnectionNetwork from "./ConnectionNetwork";
import {
  atmoFragment,
  atmoVertex,
  cloudFragment,
  earthFragment,
  earthVertex,
  flareFragment,
  flareVertex,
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
const _sunView = new THREE.Vector3();

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * The FIREBLAZE brand Earth — the reference palette for the transformed state.
 *
 * Ocean: base / highlight / shadow, land: ivory / shadow, atmosphere: the warm
 * ivory limb. These drive `uBrandTransition` inside the surface shader, which
 * repaints land and ocean independently from the satellite land/ocean mask, so
 * the geography survives the recolour.
 */
const BRAND = {
  ocean: new THREE.Color("#E54B1D"),
  oceanHi: new THREE.Color("#FF7945"),
  oceanShadow: new THREE.Color("#A92B12"),
  land: new THREE.Color("#FFF0D5"),
  landShadow: new THREE.Color("#D8C3A6"),
  atmo: new THREE.Color("#FFE3BC"),
};

/**
 * The persistent Fireblaze Earth.
 *
 * Mounted once for the whole site and never unmounted between sections. The
 * camera flies an eight-scene orbital journey around a photoreal planet: the
 * NASA Blue Marble surface with its relief map, lit by a single sun whose
 * direction is rotated by the scroll, so the visible face travels from noon
 * through a real terminator into a night side with city lights, and back out
 * into a sunrise behind the planet. An independent cloud deck drifts above the
 * surface and shadows it, the ocean carries a specular glint, the limb is a
 * thin blue scattering rim, the star field fades in as the exposure drops, and
 * a controlled flare appears only when the sun is actually in frame.
 */
export default function GlobeScene({
  quality,
  coarse,
}: {
  quality: Quality;
  coarse: boolean;
}) {
  const [tex, setTex] = useState<GlobeTextures | null>(null);
  const globe = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const cirrusRef = useRef<THREE.Mesh>(null);
  const sunRef = useRef(new THREE.Vector3(1, 0.28, -0.5));
  const flareRef = useRef(0);

  useEffect(() => {
    let alive = true;
    loadGlobeTextures(quality).then((t) => {
      if (alive) setTex(t);
    });
    return () => {
      alive = false;
    };
  }, [quality]);

  // Mesh density and shading cost follow the capability tier rather than a
  // single "low" switch, so a tablet gets a genuinely good planet instead of a
  // collapsed one.
  const rank = qualityRank(quality);
  const seg = rank >= 3 ? 144 : rank === 2 ? 96 : 64;
  const fullSurface = rank >= 3;
  const withClouds = rank >= 2;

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
          uNormal: { value: null },
          uCloudRot: { value: 0 },
          uShadow: { value: fullSurface ? 1 : 0 },
          uRelief: { value: fullSurface ? 1 : 0 },
          uSun: { value: sunRef.current.clone() },
          uNightMix: { value: 0 },
          uSunWarm: { value: 0.18 },
          uAtmo: { value: 0.4 },
          uAtmoColor: { value: new THREE.Color("#7eb0ff") },
          // The scroll-driven brand transformation, plus its reference palette.
          uBrandTransition: { value: 0 },
          uOcean: { value: BRAND.ocean },
          uOceanHi: { value: BRAND.oceanHi },
          uOceanShadow: { value: BRAND.oceanShadow },
          uLand: { value: BRAND.land },
          uLandShadow: { value: BRAND.landShadow },
          uAtmoBrand: { value: BRAND.atmo },
          // Motion: the shared clock for the ocean swell and the night flicker,
          // and the tier gate for the fine work.
          uTime: { value: 0 },
          uDetail: { value: fullSurface ? 1 : 0 },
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
          uSunWarm: { value: 0.18 },
          uOpacity: { value: withClouds ? 0.46 : 0.0 },
          uUvShift: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
      }),
    [quality, fullSurface, withClouds],
  );

  // The high cirrus deck. A second, thinner shell a little further out that
  // turns the other way and samples the same photograph from a different
  // longitude, so the sky reads as two atmospheres at two altitudes instead of
  // one painted layer — real parallax over the weather deck, at the cost of a
  // single extra transparent pass, and only on the capable tiers.
  const cirrusMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthVertex,
        fragmentShader: cloudFragment,
        uniforms: {
          uMap: { value: null },
          uSun: { value: sunRef.current.clone() },
          uSunWarm: { value: 0.18 },
          uOpacity: { value: rank >= 3 ? 0.3 : 0.0 },
          uUvShift: { value: 0.37 },
        },
        transparent: true,
        depthWrite: false,
      }),
    [quality, rank],
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmoVertex,
        fragmentShader: atmoFragment,
        uniforms: {
          uColor: { value: new THREE.Color("#7eb0ff") },
          uSun: { value: sunRef.current.clone() },
          uSunWarm: { value: 0.18 },
          uIntensity: { value: 0.5 },
          uBrandTransition: { value: 0 },
          uAtmoBrand: { value: BRAND.atmo },
          // Pointer reflection — zero at rest, so the shell is untouched
          // until the pointer actually moves.
          uGlass: { value: 0 },
          uGlassDir: { value: new THREE.Vector2(1, 0) },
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
    earthMat.uniforms.uNormal.value = tex.normal;
    earthMat.needsUpdate = true;
    cloudMat.uniforms.uMap.value = tex.clouds;
    cloudMat.needsUpdate = true;
    cirrusMat.uniforms.uMap.value = tex.clouds;
    cirrusMat.needsUpdate = true;
  }, [tex, earthMat, cloudMat, cirrusMat]);

  useFrame((state) => {
    const p = clamp01(scroll.progress);
    // The planet's lighting is sampled from the same section-anchored fraction
    // the camera flies, so the terminator lands on the scene it was composed
    // for however tall that section is. Falling back to raw progress keeps the
    // lighting continuous before the section spans have been measured.
    const centre = scroll.y + state.size.height * 0.5;
    const f = sceneFraction(scroll.spans, centre);
    const docFrac = scroll.spans.length >= 2 ? f / (SCENES.length - 1) : p;
    const e = sampleEarth(docFrac);

    // The brand transformation is a second, independent scroll channel anchored
    // to the measured sections themselves: pure Blue Marble through the hero,
    // warming as it leaves, and complete by the Programs section. Because it is
    // a plain function of the section positions it is continuous, smooth and
    // fully reversible — and nothing else can reset it to blue.
    const t = brandTransition(scroll.spans, centre, p);
    brand.value = t;

    // The sun arcs *relative to the camera*, so the terminator always lands
    // where the scene's composition can afford it however far the camera has
    // travelled around the planet. Because it is a real light direction and not
    // a fade, the visible face genuinely rolls from full daylight through
    // sunset into a true night side and back out — which is what lets the city
    // lights and the star field appear at all.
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
    earthMat.uniforms.uAtmo.value = 0.24 + 0.42 * (1 - e.night * 0.6);
    (earthMat.uniforms.uAtmoColor.value as THREE.Color).setRGB(
      e.atmo[0] / 255,
      e.atmo[1] / 255,
      e.atmo[2] / 255,
      THREE.SRGBColorSpace,
    );

    (cloudMat.uniforms.uSun.value as THREE.Vector3).copy(sun);
    cloudMat.uniforms.uSunWarm.value = e.warm;
    (cirrusMat.uniforms.uSun.value as THREE.Vector3).copy(sun);
    cirrusMat.uniforms.uSunWarm.value = e.warm;

    (atmoMat.uniforms.uSun.value as THREE.Vector3).copy(sun);
    atmoMat.uniforms.uSunWarm.value = e.warm;
    (atmoMat.uniforms.uColor.value as THREE.Color).setRGB(
      e.atmo[0] / 255,
      e.atmo[1] / 255,
      e.atmo[2] / 255,
      THREE.SRGBColorSpace,
    );
    atmoMat.uniforms.uIntensity.value = 0.46 * e.rim;

    // Pointer reflection: the pointer's travel energy, aimed along the
    // direction it is actually moving, so the warm highlight sweeps around the
    // planet's limb with the pointer and rests at nothing when it stops.
    atmoMat.uniforms.uGlass.value = pointer.speed * 0.8;
    const gm = Math.hypot(pointer.x, pointer.y);
    if (gm > 1e-3) {
      (atmoMat.uniforms.uGlassDir.value as THREE.Vector2).set(
        pointer.x / gm,
        pointer.y / gm,
      );
    }

    // Feed the live transformation to the surface and the limb on every frame,
    // so the material actually rendered on screen always carries it.
    earthMat.uniforms.uBrandTransition.value = t;
    atmoMat.uniforms.uBrandTransition.value = t;

    flareRef.current = e.flare;

    // The cloud deck drifts independently. Its accumulated rotation is fed back
    // into the surface shader so the shadows the clouds cast stay locked to
    // them rather than sliding across the planet as it turns.
    const cloudRot = state.clock.elapsedTime * 0.014;
    if (cloudRef.current) cloudRef.current.rotation.y = cloudRot;
    earthMat.uniforms.uCloudRot.value = cloudRot;

    // The cirrus rides above it and turns the other way, so the two decks slide
    // past one another and the sky gains a second, slower depth.
    if (cirrusRef.current) cirrusRef.current.rotation.y = -state.clock.elapsedTime * 0.008;

    // The surface's own clock — the ocean swell and the night flicker.
    earthMat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  if (!tex) return null;

  return (
    <>
      <StarField quality={quality} />

      <PerfGovernor coarse={coarse} />

      <Rig group={globe} />

      <LensFlare sunRef={sunRef} flareRef={flareRef} />

      <group ref={globe} rotation={[0.18, -0.6, 0]}>
        <mesh material={earthMat}>
          <sphereGeometry args={[GLOBE_RADIUS, seg, seg]} />
        </mesh>

        {withClouds && (
          <CloudShell ref={cloudRef} material={cloudMat} seg={seg} />
        )}

        {/* The cirrus deck, a little further out and turning the other way. */}
        {rank >= 3 && <CloudShell ref={cirrusRef} material={cirrusMat} seg={seg} scale={1.019} />}

        {/* The geographical connection network. One persistent system that
            spans the whole journey: it is already alive on the natural blue
            Earth in soft cyan-white and crossfades to the warm brand palette as
            the planet recolours. It shares the globe group's transform, so it
            rotates with the planet and is depth-tested against the surface. */}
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

/* -------------------------------------------------------- perf governor */

/**
 * The runtime frame-rate governor.
 *
 * Measures the genuine average frame rate and, if it settles below a
 * comfortable threshold, sheds the single most expensive thing it can without
 * altering the composition: the device pixel ratio. It also raises the shared
 * `perf` flag, which the decorative layers read to drop their optional extras.
 *
 * It only ever degrades — a device that has struggled is never asked to climb
 * back up — so the experience cannot oscillate between two levels.
 */
function PerfGovernor({ coarse }: { coarse: boolean }) {
  const { setDpr, viewport } = useThree();
  const win = useRef({ frames: 0, elapsed: 0 });

  // On touch hardware the bar is higher on purpose. A phone holding a steady
  // 50 FPS is already visibly less fluid than the same page at 60, and the one
  // lever that buys the difference costs nothing anyone can see — so the
  // governor intervenes there before the visitor would have described the page
  // as "laggy", rather than only after it has collapsed well below 46.
  const threshold = coarse ? 54 : 46;

  useFrame((_, delta) => {
    const w = win.current;
    w.frames += 1;
    w.elapsed += delta;
    // Ignore the opening seconds: texture upload and shader compilation make
    // the first frames unrepresentative of the steady state.
    if (w.elapsed < 2.5) return;

    perf.fps = w.frames / w.elapsed;
    w.frames = 0;
    w.elapsed = 0;

    if (!perf.degraded && perf.fps < threshold) {
      perf.degraded = true;
      setDpr(Math.max(1, Math.min(1.25, viewport.dpr * 0.75)));
    }
  });

  return null;
}

/* ------------------------------------------------------------------ clouds */
const CloudShell = ({
  material,
  seg,
  ref,
  scale = 1.008,
}: {
  material: THREE.ShaderMaterial;
  seg: number;
  ref: React.RefObject<THREE.Mesh | null>;
  scale?: number;
}) => (
  <mesh ref={ref} scale={scale} material={material}>
    <sphereGeometry args={[GLOBE_RADIUS, seg, seg]} />
  </mesh>
);

/* ------------------------------------------------------------------ stars */

/**
 * The star field that becomes the planet's backdrop at night.
 *
 * A distant shell of size-attenuated points — real stars are pinpricks, not
 * glowing discs. Its opacity is driven by the journey timeline, so it fades up
 * as the scene's exposure drops and is invisible in daylight, exactly as an
 * orbital camera would see it.
 */
function StarField({ quality }: { quality: Quality }) {
  const { gl, size } = useThree();
  const rank = qualityRank(quality);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starVertex,
        fragmentShader: starFragment,
        uniforms: {
          uPixelRatio: { value: 1 },
          uSize: { value: rank >= 3 ? 3.0 : rank === 2 ? 2.7 : 2.4 },
          uOpacity: { value: 0 },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [rank],
  );

  const geo = useMemo(() => {
    const count = rank >= 4 ? 2600 : rank === 3 ? 2200 : rank === 2 ? 1500 : 900;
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
  }, [rank]);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state) => {
    mat.uniforms.uPixelRatio.value = gl.getPixelRatio();
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    const f = sceneFraction(scroll.spans, scroll.y + size.height * 0.5);
    mat.uniforms.uOpacity.value = sampleEarth(
      scroll.spans.length >= 2 ? f / (SCENES.length - 1) : scroll.progress,
    ).stars;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* -------------------------------------------------------------- lens flare */

/**
 * The solar flare, parented to the camera.
 *
 * Each frame the sun vector is transformed into camera space; if it is in front
 * of the lens its position is projected to the frame and the flare group is
 * placed there, one unit in front of the camera so it is always screen-aligned.
 * Off-axis it fades out, and the strength is gated by whether the scene is
 * composed toward the sun — so the flare only ever appears when the camera is
 * genuinely looking into the sun, and never simply as decoration.
 */
function LensFlare({
  sunRef,
  flareRef,
}: {
  sunRef: React.RefObject<THREE.Vector3>;
  flareRef: React.RefObject<number>;
}) {
  const { camera, size } = useThree();
  const group = useRef<THREE.Group>(null);

  const mats = useMemo(() => {
    const make = (kind: number, color: string) =>
      new THREE.ShaderMaterial({
        vertexShader: flareVertex,
        fragmentShader: flareFragment,
        uniforms: {
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uStreak: { value: kind < 0.5 ? 1 : 0 },
          uKind: { value: kind },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      });
    return {
      sun: make(0, "#ffd9a8"),
      ghostA: make(1, "#ff9a52"),
      ghostB: make(1, "#7fb6ff"),
    };
  }, []);

  useEffect(() => {
    const g = group.current;
    if (!g) return;
    camera.add(g);
    return () => {
      camera.remove(g);
    };
  }, [camera]);

  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => m.dispose());
    },
    [mats],
  );

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const cam = camera as THREE.PerspectiveCamera;
    const tanV = Math.tan((cam.fov * Math.PI) / 360);
    const aspect = size.width / size.height;

    // Sun direction in camera space. The camera looks down its own -Z.
    _sunView
      .copy(sunRef.current)
      .transformDirection(cam.matrixWorldInverse);
    const front = -_sunView.z;

    let vis = 0;
    if (front > 0.02) {
      vis = clamp((front - 0.02) / 0.4, 0, 1);
    }

    const ndcX = vis > 0 ? _sunView.x / front / (tanV * aspect) : 0;
    const ndcY = vis > 0 ? _sunView.y / front / tanV : 0;
    const off = Math.hypot(ndcX, ndcY);
    // Fade the flare out once the sun leaves the frame.
    const edge = clamp((1.2 - off) / 0.7, 0, 1);

    const o = clamp01(vis * edge * (flareRef.current ?? 0));
    const unit = tanV; // world size of one NDC unit at distance 1

    const place = (
      mesh: THREE.Mesh | null,
      mat: THREE.ShaderMaterial,
      k: number,
      scale: number,
      opacity: number,
    ) => {
      if (!mesh) return;
      mesh.position.set(-ndcX * k * unit * aspect, -ndcY * k * unit, -1);
      mesh.scale.setScalar(unit * scale);
      mesh.visible = o > 0.002;
      mat.uniforms.uOpacity.value = o * opacity;
    };

    place(mats.sun.userData.mesh, mats.sun, -1, 2.6, 0.95);
    place(mats.ghostA.userData.mesh, mats.ghostA, 0.62, 0.62, 0.34);
    place(mats.ghostB.userData.mesh, mats.ghostB, 1.14, 0.95, 0.2);
  });

  const bind = useCallback(
    (key: keyof typeof mats) => (mesh: THREE.Mesh | null) => {
      mats[key].userData.mesh = mesh;
    },
    [mats],
  );

  return (
    <group ref={group}>
      <mesh ref={bind("sun")} material={mats.sun} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={bind("ghostA")} material={mats.ghostA} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={bind("ghostB")} material={mats.ghostB} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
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
    const n = SCENES.length - 1;

    // Anchor the choreography to the sections themselves, so every section
    // keeps the composition it was designed around however tall it is.
    const f =
      scroll.spans.length >= 2
        ? sceneFraction(scroll.spans, scroll.y + size.height * 0.5)
        : clamp01(scroll.progress) * n;

    const i = Math.min(n - 1, Math.floor(f));
    const local = f - i;
    const a = SCENES[i];
    const b = SCENES[i + 1];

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
    _look.copy(_right).multiplyScalar(-panX).addScaledVector(_up, -panY);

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
