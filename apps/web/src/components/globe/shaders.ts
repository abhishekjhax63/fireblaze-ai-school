/**
 * Shaders for the Fireblaze Earth.
 *
 * The planet is real orbital photography, lit physically. Nothing is
 * recoloured: the shader only *lights* the maps — NASA Blue Marble albedo with
 * its deep-blue oceans, green vegetation, tan deserts and white ice; a
 * reflectance map that separates ocean from land; a tangent-space relief map;
 * a night city-lights emission map.
 *
 * Four shells do the work:
 *   • earth  — surface shading, relief, terminator, city lights, ocean glint
 *   • cloud  — an independent rotating deck slightly above the surface
 *   • atmo   — a thin back-side scattering limb
 *   • flare  — the controlled solar flare when the sun enters the frame
 *
 * Everything is shaded in linear light and written through a filmic tonemap.
 * The day/night cycle is a real solar-direction rotation, so the visible face
 * genuinely travels from noon through the terminator into a night side — it is
 * never faked by fading the planet's opacity.
 */

export const earthVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying vec3 vTangentW;
  varying vec3 vBitangentW;

  void main() {
    vUv = uv;
    vNormalW = normalize(mat3(modelMatrix) * normal);

    // A sphere's UV grid gives a natural tangent frame: u runs along the
    // parallels, v along the meridians. Reconstructing it here is cheaper than
    // shipping a tangent buffer, and it is exact for an equirectangular map.
    vec3 up = vec3(0.0, 1.0, 0.0);
    vec3 t = normalize(cross(up, vNormalW) + vec3(1e-5));
    vTangentW = normalize(mat3(modelMatrix) * t);
    vBitangentW = normalize(cross(vNormalW, vTangentW));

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
  uniform sampler2D uNormal;

  uniform vec3 uSun;
  uniform float uSunWarm;
  uniform float uAtmo;
  uniform vec3 uAtmoColor;
  uniform float uCloudRot;
  uniform float uShadow;
  uniform float uNightMix;
  uniform float uRelief;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying vec3 vTangentW;
  varying vec3 vBitangentW;

  const float TAU = 6.28318530718;

  /** Filmic (Narkowicz ACES) tonemap — keeps highlights from clipping. */
  vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  }

  void main() {
    // sRGB maps are decoded by the sampler, so everything below is linear light.
    vec3 albedo = texture2D(uColor, vUv).rgb;

    // Ocean separation read straight off the imagery: over water the blue
    // channel leads the red, over land and ice it does not. That test needs no
    // hand-painted mask and never mistakes a desert or an ice sheet for sea.
    float specMask = texture2D(uWater, vUv).r;
    float ocean = smoothstep(0.03, 0.20, albedo.b - albedo.r) *
                  smoothstep(0.25, 0.62, specMask);

    // Surface relief. The map carries real coastline, shelf and mountain
    // detail, so perturbing the shading normal is what stops the planet
    // reading as a smooth plastic ball under a single directional light.
    vec3 n = normalize(vNormalW);
    if (uRelief > 0.5) {
      vec3 t = normalize(vTangentW);
      vec3 b = normalize(vBitangentW);
      vec3 nm = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
      n = normalize(n + (t * nm.x + b * nm.y) * 0.42);
    }

    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);
    float dGeo = dot(normalize(vNormalW), sun);

    // Deep open water reads a little darker and bluer than coastal shelf —
    // what makes an orbital photograph's oceans legible as water and not paint.
    albedo *= mix(vec3(1.0), vec3(0.70, 0.86, 1.05), ocean * 0.85);

    // Sunlight colour: neutral at noon, deepening to amber through the
    // terminator so the sunset band belongs to the same light as the interface.
    vec3 sunColor = mix(vec3(1.0), vec3(1.0, 0.75, 0.48), uSunWarm);

    // A wide, soft terminator — a real planet's day/night line is a scattering
    // gradient, not a hard edge.
    float day = smoothstep(-0.14, 0.28, dGeo);
    float ndl = clamp((d + 0.10) / 1.10, 0.0, 1.0);

    // City lights: only where the sun has set, and only over land.
    vec3 lightMap = texture2D(uLights, vUv).rgb;
    float lightLum = max(lightMap.r, max(lightMap.g, lightMap.b));
    lightLum = smoothstep(0.06, 0.55, lightLum);
    vec3 cities = lightMap * 2.2 * uNightMix +
                  vec3(1.0, 0.76, 0.44) * lightLum * 1.35 * uNightMix;

    // Small ambient so the night side is a real night surface, not a hole.
    vec3 daySide = albedo * sunColor * (0.06 + 1.26 * ndl);
    vec3 nightSide = albedo * 0.028 + cities * (1.0 - ocean * 0.92);
    vec3 col = mix(nightSide, daySide, day);

    // Warm forward scattering hugging the terminator — the reason a real
    // sunrise has a band of colour rather than a line.
    float term = exp(-pow((dGeo - 0.02) / 0.24, 2.0));
    col += vec3(1.0, 0.50, 0.24) * term * 0.075 * uSunWarm * (1.0 - ocean * 0.5);

    // Solar reflection over water: a tight glint inside a broad sheen. Land
    // keeps only the wide, dull sheen.
    vec3 halfVec = normalize(sun + viewDir);
    float ndh = max(dot(n, halfVec), 0.0);
    float glint = pow(ndh, 320.0) * 0.85 + pow(ndh, 26.0) * 0.035;
    col += sunColor * glint * day * mix(0.25, 1.0, ocean);

    // Cloud shadow, de-rotated so it stays locked under the drifting deck.
    float shadow = texture2D(uClouds, vec2(vUv.x + uCloudRot / TAU, vUv.y)).a;
    col *= 1.0 - shadow * 0.30 * day * uShadow;

    // Atmospheric limb on the surface itself: a thin Rayleigh wash that reads
    // blue at the edge of the disc and warms where it meets the sun.
    float fres = pow(1.0 - max(dot(normalize(vNormalW), viewDir), 0.0), 3.6);
    vec3 atmoTint = mix(uAtmoColor, vec3(1.0, 0.72, 0.46), uSunWarm * 0.55);
    col += atmoTint * fres * (0.05 + 0.42 * day) * uAtmo;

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
    float day = smoothstep(-0.20, 0.32, d);

    // The shell sits a hair above the surface, so a cloud on the limb would
    // otherwise project past the planet's silhouette and read as a pale blob
    // floating in the sky. Fading the deck out before the grazing angle keeps
    // every cloud inside the disc and gives the deck a soft edge.
    float graze = smoothstep(0.05, 0.45, dot(n, viewDir));

    // Cloud tops are white in sunlight, cool grey-blue in their own shadow and
    // briefly peach where the sun grazes them at the terminator.
    vec3 sunColor = mix(vec3(1.0), vec3(1.0, 0.84, 0.66), uSunWarm);
    vec3 lit = vec3(1.0, 0.995, 0.985) * sunColor;
    vec3 shade = vec3(0.30, 0.37, 0.50);
    float rim = exp(-pow((d - 0.06) / 0.30, 2.0));
    vec3 c = mix(shade, lit, day) + vec3(1.0, 0.62, 0.34) * rim * 0.20 * uSunWarm;

    // Fully transparent on the night side — real clouds are invisible there.
    float alpha = a * uOpacity * graze * (0.04 + 0.96 * day);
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

    // A thin two-term limb: a steep rim with only a short, soft falloff
    // outside it. A wide glow term is what turns a scattering shell into the
    // oversized neon halo this is deliberately avoiding.
    float g = 1.0 - abs(dot(n, viewDir));
    float rim = pow(g, 6.5);
    float glow = pow(g, 3.4) * 0.14;
    float fres = rim + glow;
    if (fres < 0.004) discard;

    // Brightest where the limb faces the sun, decaying past the terminator.
    float sunDot = dot(n, sun);
    float lit = smoothstep(-0.55, 0.80, sunDot);

    // Mie forward scattering — the warm fringe where the limb meets the horizon.
    float mie = exp(-pow((sunDot - 0.04) / 0.26, 2.0));

    float alpha = fres * uIntensity * (0.10 + 0.90 * lit);
    if (alpha < 0.004) discard;

    vec3 c =
      uColor * (0.55 + 0.62 * lit) +
      vec3(1.0, 0.70, 0.42) * mie * 0.34 * (0.25 + 0.75 * uSunWarm);
    gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0 / 2.2)), alpha);
  }
`;

/* ------------------------------------------------------------------ stars */

/**
 * A distant star field. Rendered as size-attenuated points so the stars stay
 * pinpricks, and faded in as the environment's exposure drops — the planet's
 * own night side is what makes them visible, exactly as in orbital photography.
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

/* -------------------------------------------------------------- lens flare */

/**
 * The controlled solar flare.
 *
 * A screen-aligned quad drawn additively. It carries the sun's own bloom, a
 * short anamorphic streak and — as separate small quads placed along the axis
 * through the frame centre — a pair of classic ghosts. The whole group is
 * parented to the camera and only ever becomes visible when the sun is
 * genuinely inside the frustum, so the flare is a consequence of the camera
 * pointing at the sun rather than a decoration.
 */
export const flareVertex = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const flareFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform float uStreak;
  uniform float uKind;

  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);

    float shape;
    if (uKind < 0.5) {
      // The sun itself: a hot core inside a broad bloom, plus the streak.
      float core = exp(-pow(r / 0.14, 2.0));
      float bloom = exp(-pow(r / 0.62, 2.0)) * 0.26;
      float streak =
        exp(-pow(p.x / 0.92, 2.0)) * exp(-pow(p.y / 0.045, 2.0)) * uStreak * 0.30;
      shape = core + bloom + streak;
    } else {
      // A ghost: a soft ring with a dimmer centre, the way a real optic
      // reflects its own aperture.
      float disc = smoothstep(1.0, 0.55, r);
      float ring = exp(-pow((r - 0.72) / 0.16, 2.0)) * 0.7;
      float inner = exp(-pow(r / 0.45, 2.0)) * 0.22;
      shape = disc * 0.22 + ring + inner;
    }

    if (r > 1.35) discard;
    float a = shape * uOpacity;
    if (a < 0.002) discard;

    gl_FragColor = vec4(uColor * shape, clamp(a, 0.0, 1.0));
  }
`;
