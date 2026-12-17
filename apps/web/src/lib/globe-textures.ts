import * as THREE from "three";
import { qualityRank, type Quality } from "./scene-store";

/**
 * Shared texture cache for the Fireblaze Earth.
 *
 * Loaded once, shared by the intro sequence (which reports real readiness as
 * the loading percentage) and by the persistent globe canvas, so no texture is
 * ever fetched twice.
 *
 * The planet is real orbital photography: NASA Blue Marble surface colour with
 * its green vegetation, tan deserts and white ice intact; a separate night
 * city-lights map; ocean specular; an independent cloud deck. Nothing is
 * recoloured — the shader only *lights* these maps (day/night terminator, city
 * emission, ocean glint, atmospheric limb), so the continents stay photographic.
 *
 * Resolution adapts to the device tier: capable desktops get 4096×2048 maps so
 * coastlines stay crisp instead of breaking into blocks when the planet fills
 * the viewport; phones and low-power machines get 2048×1024.
 *
 * Colour maps are uploaded in sRGB and decoded by the GPU; data maps (water /
 * specular, night lights) are uploaded raw so their values are never remapped.
 */

export type GlobeTextures = {
  /** Photographic land-and-ocean albedo (sRGB). */
  color: THREE.Texture;
  /** Ocean/land reflectance map — bright over water, dark over land. */
  water: THREE.Texture;
  /** Night-side city emission (sRGB). */
  lights: THREE.Texture;
  /** Alpha-masked cloud deck (white RGB, coverage in alpha). */
  clouds: THREE.Texture;
  /** Tangent-space relief for the surface — coastlines, shelves, ranges. */
  normal: THREE.Texture;
};

const SOURCES: Record<TextureTier, Record<keyof GlobeTextures, string>> = {
  high: {
    color: "/textures/earth_color_4k.webp",
    water: "/textures/earth_water_4k.webp",
    lights: "/textures/earth_lights_2048.png",
    clouds: "/textures/earth_clouds_2048.webp",
    normal: "/textures/earth_normal_2048.jpg",
  },
  low: {
    color: "/textures/earth_color_2048.webp",
    water: "/textures/earth_water_2048.webp",
    lights: "/textures/earth_lights_2048.png",
    clouds: "/textures/earth_clouds_2048.webp",
    normal: "/textures/earth_normal_2048.jpg",
  },
};

/**
 * Two physical texture resolutions back the five graphics tiers: ultra/high
 * share the 4K maps, everything below shares the 2K set. Mapping the tiers onto
 * a resolution *here* — rather than giving each tier its own URL set — is what
 * keeps the cache from ever holding the same image twice.
 */
type TextureTier = "high" | "low";

const tierOf = (q: Quality): TextureTier => (qualityRank(q) >= 3 ? "high" : "low");

/** Colour maps are authored in sRGB; the rest carry raw data. */
const SRGB_KEYS: (keyof GlobeTextures)[] = ["color", "lights"];

const cache = new Map<TextureTier, GlobeTextures>();
const inflight = new Map<TextureTier, Promise<GlobeTextures>>();

function configure(
  t: THREE.Texture,
  key: keyof GlobeTextures,
  anisotropy: number,
) {
  t.colorSpace = SRGB_KEYS.includes(key)
    ? THREE.SRGBColorSpace
    : THREE.NoColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = anisotropy;
  t.generateMipmaps = true;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}

/**
 * Resolve all globe textures for a device tier. `onProgress` receives 0..1
 * based on the number of maps that have actually finished downloading.
 */
export function loadGlobeTextures(
  quality: Quality = "high",
  onProgress?: (p: number) => void,
): Promise<GlobeTextures> {
  const tier = tierOf(quality);
  const hit = cache.get(tier);
  if (hit) {
    onProgress?.(1);
    return Promise.resolve(hit);
  }
  const pending = inflight.get(tier);
  if (pending) {
    if (onProgress) pending.then(() => onProgress(1));
    return pending;
  }

  const sources = SOURCES[tier];
  const keys = Object.keys(sources) as (keyof GlobeTextures)[];
  const loader = new THREE.TextureLoader();
  const anisotropy = tier === "high" ? 16 : 8;
  let done = 0;

  const promise = Promise.all(
    keys.map(
      (key) =>
        new Promise<[keyof GlobeTextures, THREE.Texture]>((resolve) => {
          loader.load(
            sources[key],
            (texture) => {
              done += 1;
              onProgress?.(done / keys.length);
              resolve([key, configure(texture, key, anisotropy)]);
            },
            undefined,
            () => {
              // A missing map must never break the experience — report progress
              // and resolve with an empty fallback so the globe still renders.
              done += 1;
              onProgress?.(done / keys.length);
              resolve([key, configure(new THREE.Texture(), key, anisotropy)]);
            },
          );
        }),
    ),
  ).then((entries) => {
    const set = Object.fromEntries(entries) as GlobeTextures;
    cache.set(tier, set);
    return set;
  });

  inflight.set(tier, promise);
  return promise;
}

export const peekGlobeTextures = (quality: Quality = "high") =>
  cache.get(tierOf(quality));
