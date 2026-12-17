/**
 * FIREBLAZE LIQUID GLASS — the optical cursor engine.
 *
 * A single-pass, GPU-resident distortion shader that behaves like a real piece
 * of optical glass travelling through the site's warm environment. It is not a
 * particle system and it is not a fluid solve: the whole effect is one
 * fragment shader on one full-screen triangle, and every pixel further than
 * ~1.3 lens radii from the pointer is discarded before it costs anything.
 *
 * What it actually does, per frame:
 *
 *  • the lens centre eases toward the pointer on a spring, so the glass has
 *    weight and the motion reads as liquid rather than a snapped overlay;
 *  • the displacement field is the classic lens profile — zero at the centre,
 *    strongest just inside the rim, zero at the edge — so light bends with real
 *    depth and there is never a disc-shaped boundary to give the trick away;
 *  • the displacement is stretched along the spring's velocity vector, so fast
 *    movement smears the optics in the direction of travel;
 *  • a signed curl term adds a tangential swirl, which is what turns circular
 *    pointer motion into a small transparent vortex;
 *  • a ring buffer of up to four ripples expands outward as procedural waves,
 *    spawned by sharp changes of direction and by fast flicks;
 *  • the bent coordinate then samples procedural warm detail, and the result is
 *    shaped by a soft Gaussian "glass wall", a whisper of central caustics and
 *    the ripple bands — all in the Fireblaze orange family, never grey.
 *
 * Performance: one program, one attribute buffer, reused uniform objects, no
 * per-frame allocation. The rAF loop suspends itself entirely once the glass
 * has settled (≈600 ms after the pointer stops) and while the tab is hidden.
 * The device pixel ratio is capped and then lowered automatically if frames
 * start to run long, so the effect can never starve the Earth or the scroll.
 *
 * Everything here is imperative. Nothing in this file touches React state.
 */

type Ripple = { x: number; y: number; age: number };

export type LiquidGlassHandle = { destroy(): void };

const VERT = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vNdc;

  void main() {
    vNdc = aPos;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform float uAspect;
  uniform vec2  uP;         // lens centre, in height units (y up)
  uniform vec2  uDir;       // smoothed movement direction (height units, y up)
  uniform float uTime;
  uniform float uPresence;  // 1 while moving → 0 once settled
  uniform float uRadius;    // lens radius, in height units
  uniform float uSpeed;     // normalised travel speed
  uniform float uCurl;      // signed swirl, -1..1
  uniform float uWarm;      // environment warmth, 0..1
  uniform float uQuality;   // 1 on capable devices, lower to thin the effect
  uniform vec3  uAccent;    // Fireblaze orange
  uniform vec3  uPeach;     // soft peach
  uniform vec3  uIvory;     // warm highlight
  uniform vec3  uRipples[4]; // xy = centre (height units), z = age in seconds (-1 = free)

  varying vec2 vNdc;

  const float PI = 3.14159265359;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    return vnoise(p) * 0.62
         + vnoise(p * 2.03 + 11.3) * 0.26
         + vnoise(p * 4.11 - 7.7) * 0.12;
  }

  void main() {
    // Everything is measured in "height units" — x runs 0..aspect, y runs 0..1
    // — so the optics are identical on a 320px phone and a 4K panel, and no
    // device-pixel maths ever has to reach the shader.
    vec2 uv = vec2((vNdc.x * 0.5 + 0.5) * uAspect, vNdc.y * 0.5 + 0.5);

    vec2 du = uv - uP;
    float dist = length(du);
    float R = max(uRadius, 1e-4);

    // Limited distortion radius: outside the lens this fragment costs a length.
    if (dist > R * 1.75) discard;

    float r = dist / R;
    vec2 dir = dist > 1e-5 ? du / dist : vec2(0.0);
    vec2 tang = vec2(-dir.y, dir.x);

    // ── Lens profile ────────────────────────────────────────────────────────
    // sin() peaks at half the radius and returns to zero at the rim: the glass
    // bends hardest where a real lens would, never at its own centre, and the
    // displacement falls to nothing at the boundary so the lens dissolves into
    // the environment instead of showing its edge as a circle.
    float lens = sin(clamp(r, 0.0, 1.0) * PI);

    vec2 off = dir * lens * 0.030;

    // Velocity stretch — the optics smear along the direction of travel.
    off += uDir * (dot(dir, uDir) * clamp(uSpeed, 0.0, 2.0) * 0.022);

    // Curl — signed tangential swirl, the vortex for circular movement.
    off += tang * uCurl * lens * 0.026;

    // ── Procedural ripple waves ─────────────────────────────────────────────
    float wave = 0.0;
    for (int i = 0; i < 4; i++) {
      vec3 rp = uRipples[i];
      if (rp.z < 0.0) continue;

      float age = rp.z;
      vec2 rc = uv - rp.xy;
      float rr = length(rc);
      float front = age * 0.55;
      float w = 0.035 + age * 0.075;
      float band = exp(-pow((rr - front) / w, 2.0));
      float decay = max(0.0, 1.0 - age / 0.95);

      wave += band * decay;
      off += normalize(rc + 1e-5) * band * decay * 0.014;
    }

    // ── Refracted environment detail ────────────────────────────────────────
    // The warm field is sampled at the *bent* coordinate, so what you see is
    // genuinely the orange environment seen through a moving lens.
    vec2 quv = uv + off;
    float n1 = fbm(quv * 3.1 + vec2(uTime * 0.045, -uTime * 0.030));
    float n2 = fbm(quv * 6.4 - vec2(uTime * 0.055, uTime * 0.032));
    float cau = smoothstep(0.34, 1.02, n1 * 0.78 + n2 * 0.44);

    // ── Optical edges ───────────────────────────────────────────────────────
    // Two Gaussian profiles instead of any hard-edged disc: a soft annulus for
    // the "glass wall" and a very faint central sheen. Neither has a boundary
    // anywhere, so the effect can never be read as a circle drawn on the page —
    // exactly what keeps it optical rather than gamer-like.
    float wall = exp(-pow((r - 0.86) / 0.42, 2.0));
    float halo = exp(-pow(r / 0.66, 2.0));
    float bend = length(off) * 14.0;   // how hard the light is being bent

    // ── Compositing ─────────────────────────────────────────────────────────
    // The glass stays almost entirely transparent: the interior is a whisper of
    // warm caustics and the only real energy sits on the soft rim, where a real
    // lens would throw its reflection. The rim is deliberately warm rather than
    // white — a neutral highlight over the orange sky would read as a grey
    // smudge, and this is light, not dust.
    vec3 col = mix(uPeach, uIvory, 0.34) * wall * 0.54;
    col += uAccent * wall * cau * 0.46;
    col += mix(uPeach, uIvory, cau) * cau * halo * 0.16;
    col += uAccent * wave * 0.34;
    col += uPeach * wave * cau * 0.18;
    // Gentle warm floor: the glass never disappears entirely mid-journey, but it
    // also never blooms — the sky decides how much warmth it may carry.
    col *= mix(0.80, 1.0, uWarm);

    float a = wall * 0.27
            + halo * 0.045
            + cau * halo * 0.05
            + wave * 0.26
            + bend * 0.03;
    a *= uPresence * uQuality;
    a = clamp(a, 0.0, 0.44);

    gl_FragColor = vec4(col, a);
  }
`;

const ATTRS: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  depth: false,
  stencil: false,
  premultipliedAlpha: false,
  preserveDrawingBuffer: false,
  powerPreference: "high-performance",
};

/** Cap the backdrop sampling resolution. The optics are soft, so a fractional
 *  DPR is visually free and roughly halves the fragment cost at 2x displays. */
const MAX_DPR_HIGH = 1.35;
const MAX_DPR_LOW = 1.0;
const MIN_DPR = 0.7;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function createLiquidGlass(
  canvas: HTMLCanvasElement,
  options?: { lowPower?: boolean },
): LiquidGlassHandle | null {
  const gl = (canvas.getContext("webgl2", ATTRS) ||
    canvas.getContext("webgl", ATTRS)) as unknown as WebGLRenderingContext | null;
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  // One oversized triangle covers the viewport with no diagonal seam and one
  // fewer vertex than a quad.
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const aPos = gl.getAttribLocation(prog, "aPos");

  const U = (name: string) => gl.getUniformLocation(prog, name);
  const uAspect = U("uAspect");
  const uP = U("uP");
  const uDir = U("uDir");
  const uTime = U("uTime");
  const uPresence = U("uPresence");
  const uRadius = U("uRadius");
  const uSpeed = U("uSpeed");
  const uCurl = U("uCurl");
  const uWarm = U("uWarm");
  const uQuality = U("uQuality");
  const uAccent = U("uAccent");
  const uPeach = U("uPeach");
  const uIvory = U("uIvory");
  const uRipples = U("uRipples[0]") ?? U("uRipples");

  gl.useProgram(prog);
  if (aPos >= 0) {
    gl.enableVertexAttribArray(aPos);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  }

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const low = options?.lowPower === true;

  /* ---------------------------------------------------------------- palette */
  const ACCENT = [1.0, 0.522, 0.169]; // #FF852B — Fireblaze orange
  const PEACH = [1.0, 0.816, 0.667]; // #FFD0AA — soft peach
  const IVORY = [1.0, 1.0, 0.94]; // warm highlight, ~#FFF8EF
  gl.uniform3f(uAccent, ACCENT[0], ACCENT[1], ACCENT[2]);
  gl.uniform3f(uPeach, PEACH[0], PEACH[1], PEACH[2]);
  gl.uniform3f(uIvory, IVORY[0], IVORY[1], IVORY[2]);
  gl.uniform1f(uQuality, low ? 0.72 : 1.0);

  /* ------------------------------------------------------------------ state */
  let dpr = Math.min(window.devicePixelRatio || 1, low ? MAX_DPR_LOW : MAX_DPR_HIGH);
  let cssW = window.innerWidth;
  let cssH = window.innerHeight;

  let pointerX = cssW * 0.5;
  let pointerY = cssH * 0.5;
  let springX = pointerX;
  let springY = pointerY;
  let dirX = 0;
  let dirY = 0;
  let speed = 0;
  let curl = 0;
  let curlAccum = 0;
  let lastDirX = 0;
  let lastDirY = 0;
  let presence = 0;
  let lastMove = -1e9;
  let lastRipple = -1e9;

  const ripples: Ripple[] = [
    { x: 0, y: 0, age: -1 },
    { x: 0, y: 0, age: -1 },
    { x: 0, y: 0, age: -1 },
    { x: 0, y: 0, age: -1 },
  ];
  let rippleIndex = 0;
  const rippleBuf = new Float32Array(12);

  const BASE_RADIUS = low ? 54 : 68;

  let warm = 0.9;
  let warmTick = 0;
  let raf = 0;
  let lastTime = performance.now();
  let frames = 0;
  let frameCost = 0;

  /* ------------------------------------------------------------------ sizing */
  const resize = () => {
    cssW = window.innerWidth;
    cssH = window.innerHeight;
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform1f(uAspect, cssH > 0 ? cssW / cssH : 1);
  };

  /* -------------------------------------------------------------- interaction */

  /** Height-unit position of a client-space point (y up, origin bottom-left). */
  const toUnit = (cx: number, cy: number): [number, number] => [
    cssH > 0 ? cx / cssH : 0,
    cssH > 0 ? 1 - cy / cssH : 0,
  ];

  const spawnRipple = () => {
    const r = ripples[rippleIndex];
    rippleIndex = (rippleIndex + 1) % ripples.length;
    const [x, y] = toUnit(pointerX, pointerY);
    r.x = x;
    r.y = y;
    r.age = 0;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const now = performance.now();
    const dt = Math.max(1, now - lastMove);
    const vx = (event.clientX - pointerX) / dt;
    const vy = (event.clientY - pointerY) / dt;
    pointerX = event.clientX;
    pointerY = event.clientY;
    lastMove = now;

    const mag = Math.hypot(vx, vy);
    if (mag > 1e-4) {
      // Direction in height units: +x right, +y up (so screen-down is -y).
      const nx = vx / mag;
      const ny = -vy / mag;
      const dot = nx * lastDirX + ny * lastDirY;
      const cross = lastDirX * ny - lastDirY * nx;
      const turn = Math.atan2(cross, dot); // signed change of heading
      lastDirX = nx;
      lastDirY = ny;

      // Circular motion: a sustained one-way accumulation of heading change.
      curlAccum += turn;
      curl += (Math.max(-1, Math.min(1, turn * 2.2)) - curl) * 0.22;

      const sharp = Math.abs(turn) > 0.34;
      if (sharp && now - lastRipple > 90) {
        lastRipple = now;
        spawnRipple();
      }
      if (Math.abs(curlAccum) > 4.6) {
        curlAccum = 0;
        if (now - lastRipple > 60) {
          lastRipple = now;
          spawnRipple();
        }
      }
      // A fast flick leaves a wave behind it.
      if (mag > 1.25 && now - lastRipple > 150) {
        lastRipple = now;
        spawnRipple();
      }
    }

    wake();
  };

  /** A press spawns a single small wave — spring feedback you can feel. */
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    lastMove = performance.now();
    spawnRipple();
    wake();
  };

  const onLeave = () => {
    lastMove = -1e9;
  };

  /* --------------------------------------------------------------- lifecycle */
  const onVisibility = () => {
    if (document.hidden) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    } else if (presence > 0.004) {
      wake();
    }
  };

  /* ------------------------------------------------------------------- loop */
  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(48, now - lastTime) / 1000;
    lastTime = now;

    // Spring-follow the pointer: the glass trails the cursor on a stiff spring,
    // which is what gives the motion its weight and its natural overshoot-free
    // settle without any per-frame React work.
    const k = 1 - Math.exp(-dt * 26);
    const prevX = springX;
    const prevY = springY;
    springX += (pointerX - springX) * k;
    springY += (pointerY - springY) * k;

    const velX = (springX - prevX) / Math.max(0.0005, dt);
    const velY = (springY - prevY) / Math.max(0.0005, dt);
    const travel = Math.hypot(velX, velY);

    speed += (Math.min(2, travel * 0.5) - speed) * (1 - Math.exp(-dt * 14));

    if (travel > 1e-3) {
      const nx = velX / travel;
      const ny = -velY / travel;
      dirX += (nx - dirX) * 0.18;
      dirY += (ny - dirY) * 0.18;
    }
    const dm = Math.hypot(dirX, dirY) || 1;

    // Presence: near-instant on movement, gone in ~0.7 s once it stops, so the
    // glass settles and disappears inside the brief the design asks for and
    // never leaves a mark behind.
    if (now - lastMove < 110) {
      presence = Math.min(1, presence + dt * 9);
      curl *= 1 - Math.exp(-dt * 3.2);
    } else {
      presence *= Math.pow(0.0002, dt);
      curl *= Math.pow(0.02, dt);
    }

    let alive = 0;
    for (let i = 0; i < ripples.length; i++) {
      const r = ripples[i];
      if (r.age < 0) continue;
      r.age += dt;
      if (r.age > 0.95) r.age = -1;
      else alive++;
    }

    // The environment owns "how warm the world is right now"; the glass borrows
    // it so it never blooms in daylight or vanishes at midnight. Read from the
    // inline custom property (~5 Hz) — never from getComputedStyle, which would
    // force a style recalculation mid-frame.
    if (warmTick++ % 24 === 0) {
      const raw = parseFloat(
        document.documentElement.style.getPropertyValue("--env-warmth"),
      );
      if (Number.isFinite(raw)) warm = 0.55 + 0.45 * Math.min(1, Math.max(0, raw));
    }

    if (alive === 0 && presence < 0.004) {
      // Idle: the GPU goes quiet, the canvas is cleared once, and the frame
      // loop parks itself until the next pointer move.
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }

    for (let i = 0; i < ripples.length; i++) {
      const r = ripples[i];
      rippleBuf[i * 3] = r.x;
      rippleBuf[i * 3 + 1] = r.y;
      rippleBuf[i * 3 + 2] = r.age;
    }

    const [px, py] = toUnit(springX, springY);
    const radius = (BASE_RADIUS * (0.6 + 0.4 * presence)) / Math.max(1, cssH);

    gl.uniform2f(uP, px, py);
    gl.uniform2f(uDir, dirX / dm, dirY / dm);
    gl.uniform1f(uTime, now / 1000);
    gl.uniform1f(uPresence, presence);
    gl.uniform1f(uRadius, radius);
    gl.uniform1f(uSpeed, speed);
    gl.uniform1f(uCurl, curl);
    gl.uniform1f(uWarm, warm);
    if (uRipples) gl.uniform3fv(uRipples, rippleBuf);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Adaptive resolution: if the render is consistently slow, step the DPR
    // down rather than let the effect steal frames from the Earth.
    frameCost += dt;
    if (++frames === 50) {
      const avg = (frameCost / frames) * 1000;
      if (avg > 21 && dpr > MIN_DPR) {
        dpr = Math.max(MIN_DPR, dpr - 0.25);
        resize();
      }
      frames = 0;
      frameCost = 0;
    }

    raf = requestAnimationFrame(frame);
  };

  function wake() {
    if (raf) return;
    lastTime = performance.now();
    raf = requestAnimationFrame(frame);
  }

  resize();

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVisibility);

  return {
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      // Release the context explicitly so the page never leaks a GL slot across
      // hot reloads or route changes.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
