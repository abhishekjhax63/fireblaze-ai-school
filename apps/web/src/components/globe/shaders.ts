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
 * Six shells do the work:
 *   • earth  — surface recolour, relief, terminator, city lights, ocean glint
 *   • cloud  — an independent rotating deck slightly above the surface
 *   • atmo   — a thin back-side scattering limb
 *   • flare  — the controlled solar flare when the sun enters the frame
 *   • arc/node — the geographical connection network drawn over the branded
 *                globe (see ConnectionNetwork)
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

  // FIREBLAZE BRAND STATE.
  // uBrandTransition is the scroll-driven transformation: 0 = natural blue
  // Earth, 1 = the branded orange-and-ivory Earth. The three ocean stops and
  // two land stops are the reference palette; uAtmoBrand is its warm limb.
  uniform float uBrandTransition;
  uniform vec3 uOcean;
  uniform vec3 uOceanHi;
  uniform vec3 uOceanShadow;
  uniform vec3 uLand;
  uniform vec3 uLandShadow;
  uniform vec3 uAtmoBrand;

  // MOTION.
  // uTime drives every living element of the surface — the ocean swell and the
  // night-side flicker — and uDetail gates the fine work (the swell and the
  // stronger relief) off the lower device tiers, where the extra per-fragment
  // work is not worth the frames.
  uniform float uTime;
  uniform float uDetail;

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
    // reading as a smooth plastic ball under a single directional light. The
    // capable tiers are driven a little harder — the map has more range in it
    // than the default tilt reveals, and the extra slope is what makes ranges
    // and ocean trenches read as mass rather than as tint.
    vec3 n = normalize(vNormalW);
    if (uRelief > 0.5) {
      vec3 t = normalize(vTangentW);
      vec3 b = normalize(vBitangentW);
      vec3 nm = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
      n = normalize(n + (t * nm.x + b * nm.y) * (uDetail > 0.5 ? 0.56 : 0.42));
    }

    // ── LIVING OCEAN ─────────────────────────────────────────────────────
    // Three crossed swells, evaluated only over water. The wavelength is set
    // well above the sphere's own tessellation so the perturbation stays a
    // smooth travelling shape instead of aliasing into crawling noise, and the
    // amplitude is deliberately tiny: what moves is the specular highlight —
    // which breaks the mirror glint into a glitter that drifts with the sea —
    // never the geography, which must not wobble.
    if (uDetail > 0.5 && ocean > 0.004) {
      float s1 = sin(vUv.x * TAU * 9.0 + uTime * 0.50) *
                 sin(vUv.y * TAU * 6.0 - uTime * 0.40);
      float s2 = sin(vUv.x * TAU * 17.0 - uTime * 0.33) *
                 cos(vUv.y * TAU * 12.0 + uTime * 0.60);
      float s3 = sin((vUv.x * 0.6 + vUv.y) * TAU * 26.0 + uTime * 0.90);
      float swell = s1 * 0.50 + s2 * 0.32 + s3 * 0.18;
      // Named crosswise rather than cross: the latter is a GLSL built-in and
      // shadowing it is legal but needlessly compiler-dependent.
      float crosswise = s2 * 0.50 + s1 * 0.34 - s3 * 0.16;
      n = normalize(
        n +
        normalize(vTangentW) * swell * 0.085 * ocean +
        normalize(vBitangentW) * crosswise * 0.085 * ocean
      );
    }

    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 sun = normalize(uSun);
    float d = dot(n, sun);
    float dGeo = dot(normalize(vNormalW), sun);

    // Deep open water reads a little darker and bluer than coastal shelf —
    // what makes an orbital photograph's oceans legible as water and not paint.
    // The blue push is retired as the brand takes over, so the transformed
    // ocean is orange rather than muddy orange-blue.
    albedo *= mix(vec3(1.0), vec3(0.70, 0.86, 1.05), ocean * 0.85 * (1.0 - uBrandTransition));

    // ── FIREBLAZE BRAND RECOLOUR ─────────────────────────────────────────
    // A per-material transformation, not a filter: the same satellite-derived
    // ocean mask that separates sea from land repaints the two independently,
    // so coastlines, islands, shelf edges and mountain shadows all survive.
    // The luminance of the real albedo is retained as a detail multiplier, so
    // the flat brand colour still carries the terrain's texture instead of
    // looking like paint.
    float detail = dot(albedo, vec3(0.299, 0.587, 0.114));
    vec3 brandOcean = uOcean * (0.80 + detail * 0.55);
    vec3 brandLand = uLand * (0.76 + detail * 0.50);
    vec3 brandAlbedo = mix(brandLand, brandOcean, ocean);
    albedo = mix(albedo, brandAlbedo, uBrandTransition);

    // Sunlight colour: neutral at noon, deepening to amber through the
    // terminator so the sunset band belongs to the same light as the interface.
    vec3 sunColor = mix(vec3(1.0), vec3(1.0, 0.75, 0.48), uSunWarm);

    // A wide, soft terminator — a real planet's day/night line is a scattering
    // gradient, not a hard edge.
    float day = smoothstep(-0.14, 0.28, dGeo);
    float ndl = clamp((d + 0.10) / 1.10, 0.0, 1.0);

    // City lights: only where the sun has set, and only over land. They retire
    // as the brand takes over — the branded Earth is lit by its own network, not
    // by yellow city glow. A slow, wide flicker drifts across the populated
    // hemisphere so the night side reads as a living civilisation rather than a
    // printed dot map, and it is a smooth field rather than per-pixel noise so
    // it never crawls.
    float flicker = 0.80 + 0.20 * sin(uTime * 2.1 + vUv.x * 40.0 + vUv.y * 24.0);
    float nightFade = uNightMix * (1.0 - uBrandTransition * 0.8) * flicker;
    vec3 lightMap = texture2D(uLights, vUv).rgb;
    float lightLum = max(lightMap.r, max(lightMap.g, lightMap.b));
    lightLum = smoothstep(0.06, 0.55, lightLum);
    vec3 cities = lightMap * 2.2 * nightFade +
                  vec3(1.0, 0.76, 0.44) * lightLum * 1.35 * nightFade;

    // Small ambient so the night side is a real night surface, not a hole. On
    // the branded Earth the dark side settles into the deep brand shadow — a
    // crimson ocean and a warm-grey land — instead of black.
    vec3 daySide = albedo * sunColor * (0.06 + 1.26 * ndl);
    vec3 brandNight = mix(uLandShadow, uOceanShadow, ocean) * 0.30;
    vec3 nightSide = albedo * mix(0.028, 0.085, uBrandTransition) + cities * (1.0 - ocean * 0.92);
    nightSide = mix(nightSide, brandNight, uBrandTransition * (1.0 - day));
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
    // blue at the edge of the disc and warms where it meets the sun. As the
    // brand takes over the limb becomes the reference's warm ivory glow.
    float fres = pow(1.0 - max(dot(normalize(vNormalW), viewDir), 0.0), 3.6);
    vec3 atmoTint = mix(uAtmoColor, vec3(1.0, 0.72, 0.46), uSunWarm * 0.55);
    atmoTint = mix(atmoTint, uAtmoBrand, uBrandTransition * 0.85);
    col += atmoTint * fres * (0.05 + 0.42 * day) * uAtmo;

    // The lit branded ocean catches a broad warm highlight — the bright water
    // of the reference — as a separate term from the tight solar glint above,
    // so the sea reads as luminous rather than flat.
    col += uOceanHi * ocean * uBrandTransition * 0.11 * (0.35 + 0.65 * ndl);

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
  // Longitude offset into the deck. The map wraps in u, so a second shell can
  // sample the same photograph shifted — which is what lets the high cirrus
  // deck sit over the weather deck without repeating it stroke for stroke.
  uniform float uUvShift;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    // The deck is alpha-masked (white RGB, coverage in alpha).
    float a = texture2D(uMap, vec2(vUv.x + uUvShift, vUv.y)).a;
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
  uniform float uBrandTransition;
  uniform vec3 uAtmoBrand;

  // POINTER REFLECTION.
  // uGlass is the pointer's travel energy (0 at rest, 1 on a fast move) and
  // uGlassDir is the pointer direction in view space. Together they act as a
  // soft studio light on the shell: the limb brightens on whichever side the
  // pointer is moving toward, so the pointer genuinely interacts with
  // the planet's atmosphere. At rest uGlass is 0 and this term is exactly zero
  // — the reflection can never leak into the geography or the brand recolour.
  uniform float uGlass;
  uniform vec2 uGlassDir;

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

    // The limb shifts from a blue Rayleigh wash to the branded warm ivory rim
    // as the Earth transforms, so the transformed globe is edged in brand light.
    vec3 limb = mix(uColor, uAtmoBrand, uBrandTransition * 0.9);
    vec3 c =
      limb * (0.55 + 0.62 * lit) +
      mix(vec3(1.0, 0.70, 0.42), uAtmoBrand, uBrandTransition * 0.7) * mie * 0.34 * (0.25 + 0.75 * uSunWarm);

    // Optical reflection from the pointer: a restrained warm
    // highlight that rides the limb toward the pointer, strongest at the
    // grazing angle where real glass reflects most.
    vec3 nv = normalize((viewMatrix * vec4(n, 0.0)).xyz);
    float side = dot(normalize(nv.xy + 1e-4), uGlassDir) * 0.5 + 0.5;
    float reflect = uGlass * rim * smoothstep(0.30, 1.0, side);
    c += mix(vec3(1.0, 0.62, 0.30), uAtmoBrand, uBrandTransition) * reflect * 0.55;
    alpha += reflect * 0.20;

    gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0 / 2.2)), min(alpha, 1.0));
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
  uniform float uTime;
  varying float vMag;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r = length(d) * 2.0;
    if (r > 1.0) discard;

    float core = smoothstep(1.0, 0.0, r);
    vec3 c = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.96, 0.90), vMag);
    // Each star breathes on its own phase, keyed off its magnitude, so the
    // field twinkles without ever blinking in unison. Brighter stars swing
    // least, exactly as they do through a real atmosphere.
    float twinkle = 0.72 + 0.28 * sin(uTime * 1.6 + vMag * 120.0);
    float a = core * uOpacity * (0.22 + 0.78 * smoothstep(0.35, 1.0, vMag)) * twinkle;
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

/* ------------------------------------------------- connection network */

/**
 * The global intelligence network drawn over the branded planet.
 *
 * Named-city great-circle routes in four styles — a thin luminous white line, a
 * dotted orange flight path, a golden connection arc and a slowly animated
 * dash — each carrying a travelling warm pulse, over instanced city nodes with
 * a signature hub at Nagpur. Everything is depth-tested against the surface, so
 * a route crossing the far side of the globe is occluded rather than drawn over
 * the disc, and because the whole group shares the planet's transform the
 * network turns with the Earth.
 */
export const arcVertex = /* glsl */ `
  attribute float aProg;
  attribute float aSeed;
  attribute float aStyle;
  attribute float aDash;

  // The live cursor, in normalized device coordinates. uPointerActive falls
  // back to zero when the pointer rests, so the highlight fades on its own
  // rather than freezing wherever the cursor was abandoned.
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uAspect;

  varying float vProg;
  varying float vSeed;
  varying float vStyle;
  varying float vDash;
  varying float vProx;

  void main() {
    vProg = aProg;
    vSeed = aSeed;
    vStyle = aStyle;
    vDash = aDash;

    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = clip;

    // Screen-space distance to the cursor, corrected for the viewport's aspect
    // so the falloff is a circle on screen rather than an ellipse. Vertices
    // behind the camera are excluded outright — their projected position is
    // mirrored and would otherwise light up the wrong hemisphere.
    vec2 ndc = clip.xy / max(1e-4, clip.w);
    vec2 q = vec2((ndc.x - uPointer.x) * uAspect, ndc.y - uPointer.y);
    vProx =
      exp(-pow(length(q) / 0.62, 2.0)) *
      uPointerActive *
      step(0.0, clip.w);
  }
`;

export const arcFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uWhite;
  uniform vec3 uOrange;
  uniform vec3 uGold;
  // The cool phase of the journey: the same network, read over the natural
  // blue Earth, in soft cyan-white rather than the warm brand palette. uBrand
  // is the live scroll transformation, so the routes recolour continuously
  // with the planet instead of being swapped out for a second network.
  uniform vec3 uCool;
  uniform vec3 uCoolPulse;
  uniform float uBrand;

  varying float vProg;
  varying float vSeed;
  varying float vStyle;
  varying float vDash;
  varying float vProx;

  void main() {
    if (uOpacity < 0.002) discard;

    // Route style: 0 luminous white, 1 orange dotted flight path,
    // 2 golden connection arc, 3 slowly animated dash.
    float style = vStyle;

    // Each style has its own hairline weight so the network has hierarchy.
    // Additive blending over a bright ivory planet eats a faint line, so these
    // sit well above the "just visible" threshold the surface would otherwise
    // dictate.
    float base = style < 0.5 ? 0.34 : style < 1.5 ? 0.46 : style < 2.5 ? 0.52 : 0.40;
    // The natural blue Earth carries a slightly lighter, finer network than the
    // final branded planet, so the geography is never buried under the routes.
    base *= mix(0.82, 1.0, uBrand);

    // One pulse per route, travelling its length on a staggered loop. The
    // period is shared with the node activation flash, so a city lights up as a
    // signal completes its run along a route that ends there.
    float head = fract(uTime * 0.085 + vSeed);
    float d = vProg - head;
    d = d - floor(d + 0.5);
    float pulse = exp(-pow(d / 0.040, 2.0));

    float t = vProg - head + 0.16;
    t = t - floor(t + 0.5);
    float tail = exp(-pow(t / 0.12, 2.0)) * 0.34;

    float wave = base + pulse * 0.95 + tail;

    // The dash count arrives per-route from the geometry, already matched to
    // the polyline's resolution, so the dotted and drifting styles resolve
    // cleanly instead of aliasing into noise.
    float dash = 1.0;
    if (style > 0.5 && style < 1.5) {
      dash = step(0.45, fract(vProg * vDash));
    } else if (style > 2.5) {
      dash = step(0.34, fract(vProg * vDash - uTime * 0.26));
    }

    // Only the connections the cursor is actually passing over lift, and they
    // lift toward warm white rather than simply getting brighter.
    float glow = vProx * dash;

    float c = wave * dash + glow * 0.55;
    if (c < 0.002) discard;

    // Both palettes are warm orange now: the network glows in the brand colour
    // over the planet the whole way through, deepening slightly as the surface
    // transforms rather than swapping to a cool reading.
    vec3 warmTint = style < 0.5 ? uWhite : style < 1.5 ? uOrange : style < 2.5 ? uGold : uWhite;
    float styleMix = style < 0.5 ? 0.0 : style < 1.5 ? 0.35 : style < 2.5 ? 0.18 : 0.0;
    vec3 coolTint = mix(uCool, uCoolPulse, styleMix);
    vec3 tint = mix(coolTint, warmTint, uBrand);
    vec3 pulseCol = mix(uCoolPulse, uOrange, uBrand);

    // The golden arcs read a touch stronger, the dotted paths a touch finer.
    float gain = mix(0.9, style < 1.5 ? 0.92 : 1.0, uBrand);

    // Glowing routes: the line is over-driven past 1.0 and a soft orange
    // emission rides on top of the travelling pulse. Under additive blending the
    // excursion bleeds a warm halo into the dark limb, so every connection reads
    // as a lit filament rather than a flat stroke drawn over the disc.
    vec3 col = tint * base * dash * 1.38;
    col += pulseCol * (pulse * 1.45 + tail * 1.25) * dash * gain;
    col += mix(uCoolPulse, vec3(1.0, 0.9, 0.74), uBrand) * glow * 0.9;

    gl_FragColor = vec4(col, c * uOpacity);
  }
`;

export const nodeVertex = /* glsl */ `
  attribute float aSeed;
  attribute float aHub;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uAspect;

  varying float vSeed;
  varying float vHub;
  varying float vProx;

  void main() {
    vSeed = aSeed;
    vHub = aHub;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec4 clip = projectionMatrix * mv;
    gl_Position = clip;

    // Evaluated per node rather than per fragment: a point sprite shares one
    // position, so its proximity is a single value, not a gradient.
    vec2 ndc = clip.xy / max(1e-4, clip.w);
    vec2 q = vec2((ndc.x - uPointer.x) * uAspect, ndc.y - uPointer.y);
    vProx =
      exp(-pow(length(q) / 0.5, 2.0)) *
      uPointerActive *
      step(0.0, clip.w);

    // Mild distance attenuation so nodes stay small but legible, and the hub
    // sits a little larger than the cities it connects.
    gl_PointSize =
      uSize * (1.0 + vHub * 0.85) * (1.0 + vProx * 0.5) * uPixelRatio *
      (2.6 / max(0.6, -mv.z));
  }
`;

export const nodeFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uNode;
  uniform vec3 uCore;
  // The cool phase of the journey: luminous white-cyan cities over the natural
  // blue Earth, crossfading to the warm brand nodes as uBrand rises.
  uniform vec3 uNodeCool;
  uniform vec3 uCoreCool;
  uniform float uBrand;

  varying float vSeed;
  varying float vHub;
  varying float vProx;

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float r = length(p) * 2.0;
    if (r > 1.0) discard;

    vec3 node = mix(uNodeCool, uNode, uBrand);
    vec3 core = mix(uCoreCool, uCore, uBrand);

    float coreMask = smoothstep(1.0, 0.0, r);

    // A slow ambient ring, staggered per node so the field never blinks in
    // unison — the signature of a network that is thinking rather than blinking.
    float t = fract(uTime * 0.16 + vSeed);
    float ring = exp(-pow((r - t) / 0.10, 2.0)) * (1.0 - t);

    // The activation flash: a brief burst on the route pulse period, so it
    // reads as a signal that has just arrived at this city.
    float at = fract(uTime * 0.085 + vSeed);
    float act = exp(-pow((at - 0.02) / 0.05, 2.0));

    float hub = 1.0 + vHub * 0.9;
    // A city the cursor is near wakes up: brighter core, and a halo rather than
    // a hard-edged disc.
    float hl = 1.0 + vProx * 1.5;

    vec3 c = core * pow(coreMask, 2.4) * hub * hl
           + node * ring * 0.9 * hl
           + mix(core, node, 0.4) * act * 0.9
           + node * vProx * exp(-pow(r / 0.85, 2.0)) * 0.55;

    float a = (coreMask * 0.95 + ring * 0.80 + act * 0.55) * uOpacity;
    a = clamp(a * (1.0 + vProx * 0.75), 0.0, 1.0);
    if (a < 0.004) discard;

    gl_FragColor = vec4(c, a);
  }
`;
