import * as THREE from "three";

/**
 * Shared texture cache for the Fireblaze Earth.
 *
 * Loaded once, shared by the intro sequence (which reports real readiness as
 * the loading percentage) and by the persistent globe canvas, so no texture is
 * ever fetched twice.
 *
 * Source imagery: the three.js project's public-domain planet maps. They are
 * used as *data*, not as final colour — the specular map doubles as a land
 * mask and the colour map's luminance drives the orange/ivory recolour in
 * components/globe/shaders.ts. The planet is never shown as a blue NASA Earth.
 */

export const GLOBE_TEXTURE_FILES = {
  color: "/textures/earth_atmos_2048.jpg",
  spec: "/textures/earth_specular_2048.jpg",
  clouds: "/textures/earth_clouds_1024.png",
  night: "/textures/earth_lights_2048.png",
  normal: "/textures/earth_normal_2048.jpg",
} as const;

export type GlobeTextures = {
  color: THREE.Texture;
  spec: THREE.Texture;
  clouds: THREE.Texture;
  night: THREE.Texture;
  normal: THREE.Texture;
};

let cache: GlobeTextures | null = null;
let inflight: Promise<GlobeTextures> | null = null;

function configure(t: THREE.Texture) {
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}

/**
 * Resolve all globe textures. `onProgress` receives 0..1 based on the number of
 * maps that have actually finished downloading.
 */
export function loadGlobeTextures(
  onProgress?: (p: number) => void,
): Promise<GlobeTextures> {
  if (cache) {
    onProgress?.(1);
    return Promise.resolve(cache);
  }
  if (inflight) {
    if (onProgress) inflight.then(() => onProgress(1));
    return inflight;
  }

  const loader = new THREE.TextureLoader();
  const keys = Object.keys(GLOBE_TEXTURE_FILES) as (keyof GlobeTextures)[];
  let done = 0;

  inflight = Promise.all(
    keys.map(
      (key) =>
        new Promise<[keyof GlobeTextures, THREE.Texture]>((resolve, reject) => {
          loader.load(
            GLOBE_TEXTURE_FILES[key],
            (texture) => {
              done += 1;
              onProgress?.(done / keys.length);
              resolve([key, configure(texture)]);
            },
            undefined,
            () => {
              // A missing map must never break the experience — report progress
              // and resolve with a 1x1 fallback so the globe still renders.
              done += 1;
              onProgress?.(done / keys.length);
              const fallback = new THREE.Texture();
              resolve([key, fallback]);
            },
          );
        }),
    ),
  ).then((entries) => {
    cache = Object.fromEntries(entries) as GlobeTextures;
    return cache;
  });

  return inflight;
}

export const peekGlobeTextures = () => cache;
