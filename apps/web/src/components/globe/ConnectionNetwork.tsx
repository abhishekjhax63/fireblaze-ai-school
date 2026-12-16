"use client";

import { useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  GEO_LINKS,
  GEO_NODES,
  GLOBE_RADIUS,
  buildArc,
  latLngToVec3,
} from "./geo";
import { arcFragment, arcVertex, nodeFragment, nodeVertex } from "./shaders";
import { sampleEarth } from "@/lib/environment";
import { scroll, type Quality } from "@/lib/scene-store";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The geographical connection network over the branded planet.
 *
 * Thin ivory great-circle arcs with travelling light pulses link twenty real
 * cities, with Nagpur at the centre of the densest part of the web; a subset of
 * the links is drawn as a dotted orbital trail for a second rhythm. Everything
 * shares the globe group's transform, so the network rotates with the planet,
 * and it is depth-tested against the surface, so a path crossing the far side
 * is naturally occluded rather than drawn over the disc.
 *
 * It fades in on the same uBrand value as the surface recolour, so it only ever
 * appears once the planet has become the Fireblaze Earth.
 */
export default function ConnectionNetwork({ quality }: { quality: Quality }) {
  const { gl } = useThree();
  const segs = quality === "low" ? 22 : 40;

  const arcGeo = useMemo(() => {
    const positions: number[] = [];
    const prog: number[] = [];
    const seed: number[] = [];
    const dash: number[] = [];

    GEO_LINKS.forEach((link, li) => {
      const [ai, bi, dotted] = link;
      const pts = buildArc(GEO_NODES[ai], GEO_NODES[bi], segs);
      const s = (li % 7) / 7 + 0.03;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
        prog.push(i / segs, (i + 1) / segs);
        seed.push(s, s);
        dash.push(dotted ? 1 : 0, dotted ? 1 : 0);
      }
    });

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("aProg", new THREE.Float32BufferAttribute(prog, 1));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    g.setAttribute("aDash", new THREE.Float32BufferAttribute(dash, 1));
    return g;
  }, [segs]);

  const nodeGeo = useMemo(() => {
    const positions: number[] = [];
    const seed: number[] = [];
    const v = new THREE.Vector3();
    GEO_NODES.forEach((n, i) => {
      latLngToVec3(n.lat, n.lng, GLOBE_RADIUS * 1.004, v);
      positions.push(v.x, v.y, v.z);
      seed.push((i * 0.37) % 1);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    return g;
  }, []);

  const arcMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: arcVertex,
        fragmentShader: arcFragment,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#fff2df") },
          uPulse: { value: new THREE.Color("#ff8a3d") },
          uDashFreq: { value: segs * 0.8 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
      }),
    [segs],
  );

  const nodeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: nodeVertex,
        fragmentShader: nodeFragment,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uNode: { value: new THREE.Color("#ff5a2a") },
          uCore: { value: new THREE.Color("#fff6ec") },
          uPixelRatio: { value: 1 },
          uSize: { value: quality === "low" ? 8 : 11 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
      }),
    [quality],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const e = sampleEarth(clamp01(scroll.progress));
    // Only appears as the planet becomes the branded Earth.
    const vis = THREE.MathUtils.smoothstep(e.brand, 0.32, 0.82);
    arcMat.uniforms.uTime.value = t;
    arcMat.uniforms.uOpacity.value = vis * 0.92;
    nodeMat.uniforms.uTime.value = t;
    nodeMat.uniforms.uOpacity.value = vis;
    nodeMat.uniforms.uPixelRatio.value = gl.getPixelRatio();
  });

  useEffect(() => {
    return () => {
      arcGeo.dispose();
      nodeGeo.dispose();
      arcMat.dispose();
      nodeMat.dispose();
    };
  }, [arcGeo, nodeGeo, arcMat, nodeMat]);

  return (
    <>
      <lineSegments geometry={arcGeo} material={arcMat} frustumCulled={false} />
      <points geometry={nodeGeo} material={nodeMat} frustumCulled={false} />
    </>
  );
}
