/**
 * Shaders for the Fireblaze Earth.
 *
 * The planet is rendered photorealistically: the real daytime colour map is
 * shown as photographed, blended against the real night-lights map across a
 * physically-inspired day/night terminator. Nothing is recoloured to the brand
 * palette — Fireblaze orange lives in the interface, never in the planet.
 *
 * Three shells do the work:
 *   • earth  — day/night blend, ocean specular glint, warm terminator
 *   • cloud  — an independent rotating shell lit by the same sun vector
 *   • atmo   — a back-side fresnel shell giving the blue atmospheric limb
 */

export const earthVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying vec3 vTangentW;
  varying vec3 vBitangentW;

  void main() {
    vUv = uv;
    mat3 m = mat3(modelMatrix);
    vNormalW = normalize(m * normal);

    // Reconstruct a surface frame from the sphere's own parametrisation so the
    // normal map can perturb the lighting without a separate tangent attribute.
    vec3 posN = normalize(position);
    vec3 t = normalize(cross(vec3(0.0, 1.0, 0.0), posN));
    vec3 b = normalize(cross(posN, t));
    vTangentW = normalize(m * t);
    vBitangentW = normalize(m * b);

    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vPosW = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const earthFragment = /* glsl */ `
  uniform sampler2D uColor;
  uniform sampler2D uSpec;
  uniform sampler2D uNight;
  uniform sampler2D uNormal;
  uniform sampler2D uClouds;
  uniform vec3 uSun;
  uniform float uNightMix;
  uniform float uSunWarm;
  uniform float uAtmo;
  uniform vec3 uAtmoColor;
  uniform float uRelief;
  uniform float uCloudRot;
  uniform float uShadow;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying vec3 vTangentW;
  varying vec3 vBitangentW;

  const float TAU = 6.28318530718;

  void main() {
    vec3 dayCol = texture2D(uColor, vUv).rgb;
    float spec = texture2D(uSpec, vUv).r;   // 1 over open water
    float lights = texture2D(uNight, vUv).r;

    // Normal-mapped surface relief (mountains, trench shading).
    vec3 mapN = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
    vec3 n = normalize(vNormalW);
    vec3 nRelief = normalize(
      n + (vTangentW * mapN.x + vBitangentW * mapN.y) * uRelief
    );
    n = normalize(mix(n, nRelief, 0.85));

    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);

    // Soft terminator that keeps a sliver of civil twilight on the dark side.
    float day = smoothstep(-0.12, 0.32, d);

    // Sunlight: neutral near noon, warmer as the sun approaches the horizon.
    vec3 sunTint = mix(vec3(1.0), vec3(1.0, 0.72, 0.46), uSunWarm);

    vec3 col = dayCol * sunTint * (0.04 + 1.08 * day);

    // The cloud deck throws a real shadow onto the surface below it. The layer
    // rotates on its own, so the sample is de-rotated by uCloudRot, then nudged
    // toward the sun's azimuth so the shadow trails the cloud as it should.
    vec2 cloudUv = vec2(vUv.x + uCloudRot / TAU, vUv.y);
    vec2 shOff = vec2(dot(sun, vTangentW), dot(sun, vBitangentW)) * 0.02;
    float shadow = texture2D(
      uClouds,
      vec2(cloudUv.x + shOff.x, cloudUv.y - shOff.y)
    ).a;
    col *= 1.0 - shadow * 0.45 * day * uShadow;

    // Ocean specular: a tight sun glint over a broad sheen, water-masked.
    vec3 halfVec = normalize(sun + viewDir);
    float ndh = max(dot(n, halfVec), 0.0);
    float glint = pow(ndh, 420.0);
    float sheen = pow(ndh, 24.0);
    col += vec3(1.0, 0.97, 0.9) * (glint * 1.7 + sheen * 0.09) * spec * day;

    // A faint warm band hugging the terminator, as the atmosphere scatters.
    float term = exp(-pow((d + 0.02) / 0.17, 2.0));
    col += vec3(1.0, 0.5, 0.22) * term * 0.09 * (0.3 + uSunWarm);

    // City lights: real night-lights map, only ever on the dark side.
    float night = 1.0 - day;
    float cityLights = smoothstep(0.03, 0.5, lights) * night * uNightMix;
    col += vec3(1.0, 0.87, 0.64) * cityLights * (0.85 + 0.35 * uSunWarm);

    // Fresnel rim — cool blue in daylight, warming toward the terminator.
    float fres = pow(1.0 - max(dot(normalize(vNormalW), viewDir), 0.0), 3.2);
    vec3 rim = mix(uAtmoColor, vec3(1.0, 0.62, 0.34), uSunWarm * 0.75);
    col += rim * fres * (0.18 + 0.85 * day) * uAtmo;

    // Sampled maps are sRGB-decoded by the GPU; encode the result back.
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(0.4545)), 1.0);
  }
`;

/* ------------------------------------------------------------------ clouds */

export const cloudFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSun;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec4 t = texture2D(uMap, vUv);
    // Support both alpha-masked and luminance-masked cloud maps.
    float a = max(t.a, dot(t.rgb, vec3(0.3333)));
    if (a < 0.012) discard;

    vec3 n = normalize(vNormalW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);
    float day = smoothstep(-0.22, 0.42, d);

    // Sunlit cloud tops stay neutral white; only the terminator-ward edge picks
    // up the warm silver lining, and the night side falls to cool shadow.
    vec3 lit = mix(vec3(1.0, 0.9, 0.78), vec3(1.0), smoothstep(0.0, 0.5, d));
    vec3 c = mix(vec3(0.045, 0.06, 0.11), lit, day);

    gl_FragColor = vec4(pow(c, vec3(0.4545)), a * uOpacity * (0.16 + 0.9 * day));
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

  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);

    // A tight scattering limb. The shell sits 2% above the surface, so this
    // curve is what decides whether the atmosphere reads as a hairline of
    // refracted air or as a painted blue ring around the planet.
    float fres = pow(1.0 - abs(dot(n, viewDir)), 5.2);
    if (fres < 0.002) discard;

    // Brightest where the limb faces the sun, extinguished past the terminator.
    float sunDot = dot(n, sun);
    float lit = smoothstep(-0.55, 0.85, sunDot);

    // Mie forward scattering — a warm fringe where the limb meets the horizon.
    float mie = exp(-pow((sunDot - 0.08) / 0.3, 2.0));

    float alpha = fres * uIntensity * (0.05 + 1.05 * lit);
    if (alpha < 0.002) discard;

    vec3 c = uColor * (0.45 + 0.7 * lit) + vec3(1.0, 0.58, 0.32) * mie * 0.5;
    gl_FragColor = vec4(pow(max(c, 0.0), vec3(0.4545)), alpha);
  }
`;

/* ---------------------------------------------------------------- stars */

export const starsVertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;

    float twinkle = 0.65 + 0.35 * sin(uTime * 0.9 + aPhase * 6.283);
    vAlpha = uOpacity * twinkle;

    gl_PointSize = aSize * uPixelRatio * (240.0 / -mv.z);
  }
`;

export const starsFragment = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float core = smoothstep(0.5, 0.0, r);
    gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * core, core * vAlpha);
  }
`;
