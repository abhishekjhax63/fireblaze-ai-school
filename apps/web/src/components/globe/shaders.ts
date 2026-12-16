/**
 * Shaders for the Fireblaze Earth.
 *
 * The planet opens as real orbital photography — the NASA Blue Marble albedo —
 * and is then carried, purely by scroll, into the Fireblaze brand surface:
 * rich orange-red oceans beneath luminous ivory continents. One persistent mesh
 * and one shader do the whole transformation, so nothing is ever remounted or
 * hard-swapped between sections and the change is completely reversible.
 *
 * The recolour is mask-driven, never a global filter: a geographically accurate
 * land/water test recolours oceans and continents independently, while the
 * photograph's own luminance is reused as a relief signal so coastlines,
 * shelves, deserts and mountain shading all survive the transition.
 *
 * Three shells do the work:
 *   • earth  — surface recolour, lighting, terminator, city lights, ocean glint
 *   • cloud  — an independent rotating shell, lit by the same sun vector
 *   • atmo   — a back-side shell drawing the scattering limb in GlobeScene
 *
 * Everything is shaded in linear light and written through a filmic tonemap.
 */

export const earthVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vUv = uv;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vPosW = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const earthFragment = /* glsl */ `
  uniform sampler2D uColor;
  uniform sampler2D uWater;
  uniform sampler2D uClouds;
  uniform sampler2D uLights;
  uniform vec3 uSun;
  uniform float uSunWarm;
  uniform float uAtmo;
  uniform vec3 uAtmoColor;
  uniform float uCloudRot;
  uniform float uShadow;
  uniform float uNightMix;

  // Brand transformation. uBrand is the single scroll-driven 0..1 value; the
  // five palette colours are the Fireblaze Earth's ocean/land/atmosphere set.
  uniform float uBrand;
  uniform vec3 uOcean;
  uniform vec3 uOceanShadow;
  uniform vec3 uOceanHi;
  uniform vec3 uLand;
  uniform vec3 uLandShadow;
  uniform vec3 uBrandAtmo;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  const float TAU = 6.28318530718;

  /** Filmic (Narkowicz ACES) tonemap — keeps highlights from clipping. */
  vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  }

  void main() {
    // The albedo arrives in sRGB (decoded by the sampler). Ocean depth is read
    // straight off the imagery: over water the blue channel dominates the red,
    // over land and ice it does not. That test needs no masks and never
    // misclassifies a desert or an ice sheet as sea.
    vec3 photo = texture2D(uColor, vUv).rgb;
    float bMinusR = photo.b - photo.r;
    float specMask = texture2D(uWater, vUv).r;
    float ocean = smoothstep(0.03, 0.20, bMinusR) * smoothstep(0.25, 0.62, specMask);

    // Reuse the photograph's own luminance as a relief signal. The brand
    // palette supplies the hue; the imagery supplies the shading, so the
    // continents keep their coastlines and the oceans keep their depth.
    float lum = dot(photo, vec3(0.299, 0.587, 0.114));

    // Oceans: deep orange-red at the abyssal end, lifting to a warm highlight
    // over the shelves. Continents: luminous ivory over a sandier shadow.
    vec3 oceanBrand = mix(uOceanShadow, uOcean, smoothstep(0.0, 0.26, lum));
    oceanBrand = mix(oceanBrand, uOceanHi, smoothstep(0.30, 0.58, lum) * 0.65);
    vec3 landBrand = mix(uLandShadow, uLand, smoothstep(0.18, 0.58, lum));
    vec3 brandSurface = mix(landBrand, oceanBrand, ocean);
    brandSurface *= 0.86 + 0.30 * lum;

    vec3 albedo = mix(photo, brandSurface, uBrand);

    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);

    // Sunlight colour: neutral at noon, deepening to amber through the
    // terminator so the sunset band belongs to the same light as the interface.
    vec3 sunColor = mix(vec3(1.0), vec3(1.0, 0.74, 0.47), uSunWarm);

    // Deepen and cool open ocean a touch — but only while the planet is still
    // photography. Once branded the ocean is the brand orange and must not be
    // pushed back toward blue.
    albedo *= mix(vec3(1.0), vec3(0.62, 0.80, 1.06), ocean * (1.0 - uBrand));

    // Soft, wrapped terminator — a real planet's day/night line is a wide
    // scattering gradient, not a hard edge.
    float day = smoothstep(-0.16, 0.30, d);
    float ndl = clamp((d + 0.10) / 1.10, 0.0, 1.0);

    // City lights: only meaningful where the sun has set, and only over land.
    vec3 lightMap = texture2D(uLights, vUv).rgb;
    float lightLum = max(lightMap.r, max(lightMap.g, lightMap.b));
    lightLum = smoothstep(0.07, 0.55, lightLum);
    vec3 cities =
      lightMap * 2.35 * uNightMix +
      vec3(1.0, 0.74, 0.42) * lightLum * 1.55 * uNightMix;

    vec3 daySide = albedo * sunColor * (0.10 + 1.22 * ndl);
    vec3 nightSide = albedo * 0.035 + cities * (1.0 - ocean) * (1.0 - uBrand);

    vec3 col = mix(nightSide, daySide, day);

    // The branded planet is a brand object, not a photo of a real night side, so
    // it keeps a soft emission of its own rather than falling to black at
    // midnight. Kept low so it never out-glow the terminator or bloom out.
    col += brandSurface * uBrand * (0.13 + 0.30 * day);

    // Warm forward scattering hugging the terminator.
    float term = exp(-pow((d - 0.02) / 0.26, 2.0));
    col += vec3(1.0, 0.47, 0.21) * term * 0.085 * uSunWarm * (1.0 - ocean * 0.45);

    // Specular sun glint over water — tight highlight inside a broad sheen.
    vec3 halfVec = normalize(sun + viewDir);
    float ndh = max(dot(n, halfVec), 0.0);
    float glint = pow(ndh, 260.0) * 0.75 + pow(ndh, 22.0) * 0.03;
    col += sunColor * glint * ocean * day * (1.0 - uBrand * 0.6);

    // Cloud shadow, de-rotated so it stays locked under the drifting deck.
    float shadow = texture2D(uClouds, vec2(vUv.x + uCloudRot / TAU, vUv.y)).a;
    col *= 1.0 - shadow * 0.26 * day * uShadow;

    // Atmospheric limb on the surface itself — a blue Rayleigh wash that warms
    // to the brand's peach as the planet transforms.
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.2);
    vec3 atmoTint = mix(uAtmoColor, uBrandAtmo, uBrand);
    col += atmoTint * fres * (0.06 + 0.46 * day) * uAtmo;

    col = aces(col * 1.04);

    // Encode linear → sRGB for the default framebuffer.
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(1.0 / 2.2)), 1.0);
  }
`;

/* ------------------------------------------------------------------ clouds */

export const cloudFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSun;
  uniform float uSunWarm;
  uniform float uOpacity;
  uniform float uBrand;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    // The deck is alpha-masked (white RGB, coverage in alpha).
    float a = texture2D(uMap, vUv).a;
    if (a < 0.012) discard;

    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);
    float day = smoothstep(-0.22, 0.34, d);

    // The shell sits a hair above the surface, so a cloud on the limb would
    // otherwise project past the planet's silhouette and read as a pale blob
    // floating in the sky. Fading the deck out before the grazing angle keeps
    // every cloud inside the disc and gives the deck a soft edge.
    float graze = smoothstep(0.05, 0.45, dot(n, viewDir));

    // Cloud tops are white in sunlight, cool grey-blue in their own shadow and
    // briefly peach where the sun grazes them at the terminator. Once the planet
    // is branded the deck warms toward ivory so it belongs to the same surface.
    vec3 sunColor = mix(vec3(1.0), vec3(1.0, 0.82, 0.62), uSunWarm);
    vec3 lit = mix(vec3(1.0, 0.995, 0.985) * sunColor, vec3(1.0, 0.965, 0.925), uBrand);
    vec3 shade = mix(vec3(0.30, 0.37, 0.50), vec3(0.62, 0.55, 0.50), uBrand);
    float rim = exp(-pow((d - 0.06) / 0.30, 2.0));
    vec3 c = mix(shade, lit, day) + vec3(1.0, 0.62, 0.34) * rim * 0.18 * uSunWarm;

    // Fully transparent on the night side — real clouds are invisible there.
    float alpha = a * uOpacity * graze * (0.05 + 0.95 * day);
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0 / 2.2)), alpha);
  }
`;

/* ------------------------------------------------------------ atmosphere */

export const atmoVertex = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vPosW = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const atmoFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSun;
  uniform float uIntensity;
  uniform float uSunWarm;

  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);

    // Two-term limb: a steep blue rim with a shorter, softer glow outside it,
    // which is what separates a real scattering halo from a painted outline.
    float g = 1.0 - abs(dot(n, viewDir));
    float rim = pow(g, 5.5);
    float glow = pow(g, 2.1) * 0.30;
    float fres = rim + glow;
    if (fres < 0.004) discard;

    // Brightest where the limb faces the sun, decaying past the terminator.
    float sunDot = dot(n, sun);
    float lit = smoothstep(-0.55, 0.80, sunDot);

    // Mie forward scattering — the warm fringe where the limb meets the horizon.
    float mie = exp(-pow((sunDot - 0.04) / 0.28, 2.0));

    float alpha = fres * uIntensity * (0.12 + 0.88 * lit);
    if (alpha < 0.004) discard;

    vec3 c =
      uColor * (0.55 + 0.62 * lit) +
      vec3(1.0, 0.70, 0.42) * mie * 0.30 * uSunWarm;
    gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0 / 2.2)), alpha);
  }
`;

/* ------------------------------------------------------------------ stars */

/**
 * A distant star field. Rendered as size-attenuated points so the stars stay
 * pinpricks, and faded in by the environment as the exposure of the scene drops
 * — the planet's own night side is what makes them visible, exactly as it works
 * in orbital photography.
 */
export const starVertex = /* glsl */ `
  attribute float aMag;
  uniform float uPixelRatio;
  uniform float uSize;

  varying float vMag;

  void main() {
    vMag = aMag;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aMag * uPixelRatio;
  }
`;

export const starFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vMag;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r = length(d) * 2.0;
    if (r > 1.0) discard;

    float core = smoothstep(1.0, 0.0, r);
    vec3 c = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.96, 0.90), vMag);
    float a = core * uOpacity * (0.22 + 0.78 * smoothstep(0.35, 1.0, vMag));
    if (a < 0.004) discard;

    gl_FragColor = vec4(c, a);
  }
`;

/* ------------------------------------------------------- connection network */

/**
 * The geographical connection network drawn over the branded planet: thin
 * ivory great-circle arcs, glowing city nodes and light pulses travelling
 * between them. It is a decorative reading of a connected learning community,
 * not a map of verified locations.
 *
 * Everything is depth-tested against the planet, so a path that passes behind
 * the globe is naturally occluded, and the whole network is grouped with the
 * Earth so it rotates with it. `uOpacity` is driven by the same uBrand value as
 * the surface recolour, so the network fades in as the planet transforms.
 */
export const arcVertex = /* glsl */ `
  attribute float aProg;
  attribute float aSeed;
  attribute float aDash;

  varying float vProg;
  varying float vSeed;
  varying float vDash;

  void main() {
    vProg = aProg;
    vSeed = aSeed;
    vDash = aDash;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const arcFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform vec3 uPulse;
  uniform float uDashFreq;

  varying float vProg;
  varying float vSeed;
  varying float vDash;

  void main() {
    if (uOpacity < 0.002) discard;

    // A barely-there hairline so the network reads as an engraved grid.
    float base = 0.22;

    // A single pulse per arc, travelling its length on a staggered loop.
    float head = fract(uTime * 0.14 + vSeed);
    float d = vProg - head;
    d = d - floor(d + 0.5);
    float pulse = exp(-pow(d / 0.045, 2.0));

    // A soft comet tail trailing behind the pulse.
    float t = vProg - head + 0.18;
    t = t - floor(t + 0.5);
    float tail = exp(-pow(t / 0.13, 2.0)) * 0.35;

    float c = base + pulse * 0.9 + tail;

    // A subset of the paths is drawn as a dotted orbital trail rather than a
    // solid hairline, which is what gives the network its second rhythm.
    float dash = mix(1.0, step(0.42, fract(vProg * uDashFreq)), vDash);
    c *= dash;
    if (c < 0.002) discard;

    vec3 col = uColor * base * dash + uPulse * (pulse * 0.95 + tail) * dash;
    gl_FragColor = vec4(col, c * uOpacity);
  }
`;

export const nodeVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uPixelRatio;
  uniform float uSize;

  varying float vSeed;

  void main() {
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    // Mild distance attenuation so nodes stay small but legible.
    gl_PointSize = uSize * uPixelRatio * (2.6 / max(0.6, -mv.z));
  }
`;

export const nodeFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uNode;
  uniform vec3 uCore;

  varying float vSeed;

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float r = length(p) * 2.0;
    if (r > 1.0) discard;

    float core = smoothstep(1.0, 0.0, r);
    // An expanding ring per node, staggered by its seed.
    float t = fract(uTime * 0.42 + vSeed);
    float ring = exp(-pow((r - t) / 0.09, 2.0)) * (1.0 - t);

    vec3 c = uCore * pow(core, 2.4) + uNode * ring * 0.9;
    float a = (core * 0.95 + ring * 0.85) * uOpacity;
    if (a < 0.004) discard;

    gl_FragColor = vec4(c, a);
  }
`;
