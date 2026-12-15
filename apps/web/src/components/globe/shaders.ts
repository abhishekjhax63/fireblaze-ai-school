/**
 * Shaders for the Fireblaze Earth.
 *
 * The planet is real orbital photography, not a stylised globe. The surface is
 * the NASA Blue Marble albedo, lit by a single physically-inspired sun; the
 * night side is driven by a real city-lights emission map; the oceans carry a
 * specular sun glint; and the limb is a thin, blue Rayleigh-style rim. Nothing
 * about the continents is recoloured, so vegetation, deserts, ice and shallow
 * shelves all read as they do in the source imagery.
 *
 * Three shells do the work:
 *   • earth  — surface lighting, terminator, city lights, ocean glint
 *   • cloud  — an independent rotating shell, lit by the same sun vector
 *   • atmo   — a back-side shell drawing the scattering limb in GlobeScene
 *
 * Everything is shaded in linear light and written through a filmic tonemap, so
 * a fully lit noon surface resolves without clipping and the terminator rolls
 * off smoothly instead of banding.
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
    vec3 albedo = texture2D(uColor, vUv).rgb;
    float bMinusR = albedo.b - albedo.r;
    float specMask = texture2D(uWater, vUv).r;
    float ocean = smoothstep(0.03, 0.20, bMinusR) * smoothstep(0.25, 0.62, specMask);

    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);

    // Sunlight colour: neutral at noon, deepening to amber through the
    // terminator so the sunset band belongs to the same light as the interface.
    vec3 sunColor = mix(vec3(1.0), vec3(1.0, 0.74, 0.47), uSunWarm);

    // Deepen and cool open ocean a touch; every other surface is left as shot.
    albedo *= mix(vec3(1.0), vec3(0.62, 0.80, 1.06), ocean);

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
    vec3 nightSide = albedo * 0.035 + cities * (1.0 - ocean);

    vec3 col = mix(nightSide, daySide, day);

    // Warm forward scattering hugging the terminator.
    float term = exp(-pow((d - 0.02) / 0.26, 2.0));
    col += vec3(1.0, 0.47, 0.21) * term * 0.085 * uSunWarm * (1.0 - ocean * 0.45);

    // Specular sun glint over water — tight highlight inside a broad sheen.
    vec3 halfVec = normalize(sun + viewDir);
    float ndh = max(dot(n, halfVec), 0.0);
    float glint = pow(ndh, 260.0) * 0.75 + pow(ndh, 22.0) * 0.03;
    col += sunColor * glint * ocean * day;

    // Cloud shadow, de-rotated so it stays locked under the drifting deck.
    float shadow = texture2D(uClouds, vec2(vUv.x + uCloudRot / TAU, vUv.y)).a;
    col *= 1.0 - shadow * 0.26 * day * uShadow;

    // Atmospheric limb on the surface itself — a blue Rayleigh wash that is
    // strongest at grazing angles and follows the sun around the planet.
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.2);
    col += uAtmoColor * fres * (0.06 + 0.46 * day) * uAtmo;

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
    // briefly peach where the sun grazes them at the terminator.
    vec3 sunColor = mix(vec3(1.0), vec3(1.0, 0.82, 0.62), uSunWarm);
    vec3 lit = vec3(1.0, 0.995, 0.985) * sunColor;
    vec3 shade = vec3(0.30, 0.37, 0.50);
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
