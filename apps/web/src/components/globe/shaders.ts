/**
 * Shaders for the Fireblaze globe.
 *
 * The source imagery is a real equirectangular Earth map, but it is not shown
 * as photographed — luminance splits land from ocean, and each is remapped to
 * the brand's orange family. City lights are re-lit in Fireblaze orange on the
 * night side, and a fresnel rim keeps the planet reading as an ember against
 * the porcelain environment.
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
  uniform sampler2D uSpec;
  uniform sampler2D uNight;
  uniform vec3 uSun;
  uniform vec3 uDeep;
  uniform vec3 uOcean;
  uniform vec3 uLand;
  uniform vec3 uHigh;
  uniform vec3 uFire;
  uniform float uNightMix;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec3 base = texture2D(uColor, vUv).rgb;
    float lum = dot(base, vec3(0.299, 0.587, 0.114));

    // Land / ocean split from luminance, then each remapped to the brand ramp.
    float land = smoothstep(0.30, 0.52, lum);
    vec3 oceanCol = mix(uDeep, uOcean, smoothstep(0.04, 0.30, lum));
    vec3 landCol = mix(uLand, uHigh, smoothstep(0.52, 0.80, lum));
    vec3 col = mix(oceanCol, landCol, land);

    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);
    float day = smoothstep(-0.22, 0.42, d);

    // Diffuse plus a floor of ambient so the night limb never goes pitch black.
    col *= (0.24 + 1.06 * day);

    // City lights, only where the map has them and only on the night side.
    float nl = dot(texture2D(uNight, vUv).rgb, vec3(0.3333));
    float night = clamp(1.0 - day, 0.0, 1.0);
    float lights = smoothstep(0.10, 0.55, nl) * night * uNightMix;
    col += uFire * lights * 1.25;

    // Sun glint on water, using the specular map to mask land out.
    float spec = texture2D(uSpec, vUv).r;
    vec3 halfVec = normalize(sun + viewDir);
    float glint = pow(max(dot(n, halfVec), 0.0), 48.0) * spec * day;
    col += vec3(1.0, 0.86, 0.72) * glint * 0.55;

    // Fresnel rim in brand fire.
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
    col += uFire * fres * 0.45;

    // A slow travelling shimmer keeps the surface alive without motion sickness.
    float shimmer = sin(vUv.x * 34.0 + uTime * 0.6) * 0.5 + 0.5;
    col += uFire * shimmer * 0.02;

    // Sampled textures are sRGB-decoded by the GPU, so encode the result back.
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(0.4545)), 1.0);
  }
`;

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
  uniform float uIntensity;

  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vPosW);
    float fres = pow(1.0 - abs(dot(n, viewDir)), 2.6);
    float alpha = fres * uIntensity;
    gl_FragColor = vec4(uColor * fres, alpha);
  }
`;
