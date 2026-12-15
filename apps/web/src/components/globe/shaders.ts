/**
 * Shaders for the Fireblaze Earth.
 *
 * The planet is a stylised, geographically-accurate orange-and-ivory globe —
 * the premium object from the reference, not a photographic blue NASA Earth.
 * The trick is that the satellite maps we already ship carry the information
 * the recolour needs:
 *
 *   • the specular map is white over open water and black over land, so it
 *     doubles as a precise land/ocean mask;
 *   • the daytime colour map's luminance separates deep ocean from shallow
 *     shelf, and arid plateau from forested terrain.
 *
 * Two shells do the work:
 *   • earth  — independent land and ocean recolouring, soft shading, warm rim
 *   • cloud  — an independent rotating shell lit by the same sun vector
 * The atmospheric limb is drawn by a third, back-side shell in GlobeScene.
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
    vec3 src = texture2D(uColor, vUv).rgb;
    float spec = texture2D(uSpec, vUv).r;   // ~1 over open water
    float lum = dot(src, vec3(0.299, 0.587, 0.114));

    // Land mask, read straight from the specular map.
    float water = smoothstep(0.32, 0.68, spec);

    // Oceans: a smooth orange → deep-red ramp. Deeper (darker in the source)
    // water reads as the deep red, shallow shelves as the brighter orange.
    vec3 ocean = mix(
      vec3(0.72, 0.16, 0.08),
      vec3(1.0, 0.52, 0.19),
      smoothstep(0.02, 0.26, lum)
    );

    // Continents: luminous ivory. Arid terrain stays near-white; forested and
    // mountainous terrain picks up a faint warm shadow from the source map.
    vec3 land = mix(
      vec3(1.0, 0.88, 0.76),
      vec3(1.0, 0.99, 0.96),
      smoothstep(0.08, 0.5, lum)
    );

    vec3 base = mix(land, ocean, water);

    // Normal-mapped relief (mountain ranges, ocean trenches).
    vec3 mapN = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
    vec3 n = normalize(vNormalW);
    vec3 nRelief = normalize(
      n + (vTangentW * mapN.x + vBitangentW * mapN.y) * uRelief
    );
    n = normalize(mix(n, nRelief, 0.8));

    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);

    // A very soft terminator. The globe is a bright premium object, so the
    // shaded limb only ever dims gently — it never falls away to black.
    float day = smoothstep(-0.35, 0.55, d);

    // Sunlight warms as the journey moves toward the ember evening.
    vec3 sunTint = mix(vec3(1.0), vec3(1.0, 0.86, 0.72), uSunWarm);

    vec3 col = base * sunTint * (0.72 + 0.5 * day);

    // The cloud deck throws a real shadow onto the surface below it. The layer
    // rotates on its own, so the sample is de-rotated by uCloudRot, then nudged
    // toward the sun's azimuth so the shadow trails the cloud as it should.
    vec2 cloudUv = vec2(vUv.x + uCloudRot / TAU, vUv.y);
    vec2 shOff = vec2(dot(sun, vTangentW), dot(sun, vBitangentW)) * 0.02;
    float shadow = texture2D(
      uClouds,
      vec2(cloudUv.x + shOff.x, cloudUv.y - shOff.y)
    ).a;
    col *= 1.0 - shadow * 0.3 * day * uShadow;

    // Ocean specular: a tight sun glint over a broad sheen, water-masked.
    vec3 halfVec = normalize(sun + viewDir);
    float ndh = max(dot(n, halfVec), 0.0);
    float glint = pow(ndh, 260.0);
    float sheen = pow(ndh, 18.0);
    col += vec3(1.0, 0.95, 0.88) * (glint * 1.1 + sheen * 0.08) * water * day;

    // A faint warmth hugging the terminator.
    float term = exp(-pow((d + 0.02) / 0.28, 2.0));
    col += vec3(1.0, 0.55, 0.3) * term * 0.06 * uSunWarm;

    // The far limb darkens a little as the evening deepens — never to black,
    // and never with city lights.
    col *= 1.0 - (1.0 - day) * 0.28 * uNightMix;

    // Fresnel rim — warm, somewhere between the atmosphere and the sun.
    float fres = pow(1.0 - max(dot(normalize(vNormalW), viewDir), 0.0), 3.0);
    vec3 rim = mix(uAtmoColor, vec3(1.0, 0.72, 0.42), uSunWarm * 0.6);
    col += rim * fres * (0.25 + 0.6 * day) * uAtmo;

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
    float day = smoothstep(-0.3, 0.5, d);

    // Soft warm-white cloud tops; the shaded side picks up a faint peach tone
    // rather than grey, so the deck stays inside the palette.
    vec3 lit = mix(vec3(1.0, 0.93, 0.86), vec3(1.0), smoothstep(0.0, 0.55, d));
    vec3 shade = vec3(0.96, 0.72, 0.6);
    vec3 c = mix(shade, lit, day);

    gl_FragColor = vec4(pow(c, vec3(0.4545)), a * uOpacity * (0.4 + 0.62 * day));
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
    // curve decides whether the atmosphere reads as a hairline of refracted air
    // or as an oversized painted halo around the planet.
    float fres = pow(1.0 - abs(dot(n, viewDir)), 5.2);
    if (fres < 0.002) discard;

    // Brightest where the limb faces the sun, gently fading past the terminator.
    float sunDot = dot(n, sun);
    float lit = smoothstep(-0.6, 0.9, sunDot);

    // Mie forward scattering — a warm fringe where the limb meets the horizon.
    float mie = exp(-pow((sunDot - 0.08) / 0.34, 2.0));

    float alpha = fres * uIntensity * (0.16 + 0.95 * lit);
    if (alpha < 0.002) discard;

    vec3 c = uColor * (0.55 + 0.6 * lit) + vec3(1.0, 0.8, 0.62) * mie * 0.4;
    gl_FragColor = vec4(pow(max(c, 0.0), vec3(0.4545)), alpha);
  }
`;

/* ------------------------------------------------ luminous points (network) */

/**
 * Round, softly-glowing points used for the city nodes and the light pulses
 * travelling along the connection arcs. Drawn as points rather than instanced
 * spheres: a 4.x world-space sphere at the arc scale would be sub-pixel, and a
 * screen-space quad keeps the glow crisp on every viewport without a single
 * extra triangle.
 */
export const nodeVertex = /* glsl */ `
  attribute float aSize;
  attribute float aGlow;

  uniform float uPixelRatio;
  uniform float uTime;

  varying float vGlow;

  void main() {
    // A slow, per-node breathing so the network reads as alive rather than
    // printed on. The phase is derived from the node's own size so it never
    // needs a second attribute.
    vGlow = aGlow * (0.78 + 0.22 * sin(uTime * 1.6 + aSize * 4.0));

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (260.0 / max(0.001, -mv.z));
  }
`;

export const nodeFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uCore;
  uniform float uOpacity;

  varying float vGlow;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r = length(d) * 2.0;
    if (r > 1.0) discard;

    // A tight bright core inside a broad soft halo.
    float core = smoothstep(0.42, 0.0, r);
    float halo = pow(1.0 - r, 2.6);

    vec3 c = uCore * core + uColor * (1.0 - core);
    float a = (core * 0.95 + halo * 0.55) * uOpacity * vGlow;
    if (a < 0.004) discard;

    gl_FragColor = vec4(pow(max(c, 0.0), vec3(0.4545)), a);
  }
`;
