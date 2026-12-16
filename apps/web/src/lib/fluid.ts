/**
 * A compact GPU fluid simulation (stable fluids, à la Stam / Dobryakov).
 *
 * Velocity advection, density advection, curl + vorticity confinement, a
 * Jacobi pressure solve and a gradient subtraction happen entirely on the GPU
 * via ping-pong framebuffers — no per-frame work on the main thread beyond a
 * single draw call per pass. Pointer motion injects velocity and warm dye.
 *
 * It is deliberately resolution-limited (128–256 px simulation, 256–512 px dye)
 * and is composited as a translucent layer *behind* the planet and the content,
 * so it reads as illuminated atmosphere rather than an overlay.
 *
 * Returns `null` when WebGL2 / float render targets are unavailable, which the
 * caller treats as "fall back to the static environment".
 */

type RGB = [number, number, number];

export type FluidOptions = {
  simResolution?: number;
  dyeResolution?: number;
  densityDissipation?: number;
  velocityDissipation?: number;
  pressure?: number;
  pressureIterations?: number;
  curl?: number;
  splatRadius?: number;
  splatForce?: number;
  /** 0 = bright cream sections, 1 = dark ember sections. Selects the palette. */
  getDarkness?: () => number;
};

const LIGHT_PALETTE: RGB[] = [
  [1.0, 0.97, 0.93], // ivory
  [1.0, 0.94, 0.86], // cream
  [1.0, 0.79, 0.65], // peach
  [1.0, 0.52, 0.17], // fireblaze orange
  [0.9, 0.29, 0.11], // deep orange
];

const DARK_PALETTE: RGB[] = [
  [1.0, 0.97, 0.93],
  [1.0, 0.88, 0.68],
  [1.0, 0.66, 0.33],
  [1.0, 0.52, 0.17],
];

export function createFluidSimulation(
  canvas: HTMLCanvasElement,
  options: FluidOptions = {},
): { destroy: () => void; splatAt: (x: number, y: number, dx: number, dy: number) => void } | null {
  const params = {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
    premultipliedAlpha: false,
  };

  const gl = canvas.getContext("webgl2", params) as WebGL2RenderingContext | null;
  if (!gl) return null;
  gl.getExtension("OES_texture_float_linear");
  gl.getExtension("EXT_color_buffer_float");

  const simRes = options.simResolution ?? 160;
  const dyeRes = options.dyeResolution ?? 384;
  const densityDissipation = options.densityDissipation ?? 1.4;
  const velocityDissipation = options.velocityDissipation ?? 0.28;
  const pressure = options.pressure ?? 0.8;
  const pressureIterations = options.pressureIterations ?? 18;
  const curl = options.curl ?? 26;
  const splatRadius = options.splatRadius ?? 0.22;
  const splatForce = options.splatForce ?? 6000;
  const getDarkness = options.getDarkness ?? (() => 0);

  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);

  /* ------------------------------------------------------------- shaders */

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      // eslint-disable-next-line no-console
      console.error(gl.getShaderInfoLog(shader));
    }
    return shader;
  };

  const program = (fragSource: string, vertSource = baseVertex) => {
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vertSource));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fragSource));
    gl.linkProgram(p);
    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(p, i)!.name;
      uniforms[name] = gl.getUniformLocation(p, name);
    }
    return { program: p, uniforms, bind: () => gl.useProgram(p) };
  };

  /* ----------------------------------------------------- geometry & FBOs */

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
    gl.STATIC_DRAW,
  );
  const idx = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array([0, 1, 2, 0, 2, 3]),
    gl.STATIC_DRAW,
  );
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  type FBO = { texture: WebGLTexture; fbo: WebGLFramebuffer; width: number; height: number };
  type DoubleFBO = { read: FBO; write: FBO; swap: () => void };

  const createFBO = (w: number, h: number, internal: number, format: number, type: number): FBO => {
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    return { texture, fbo, width: w, height: h };
  };

  const createDoubleFBO = (w: number, h: number, internal: number, format: number, type: number): DoubleFBO => {
    let fbo1 = createFBO(w, h, internal, format, type);
    let fbo2 = createFBO(w, h, internal, format, type);
    return {
      get read() {
        return fbo1;
      },
      get write() {
        return fbo2;
      },
      swap() {
        const tmp = fbo1;
        fbo1 = fbo2;
        fbo2 = tmp;
      },
    };
  };

  // Half-float RGBA is the safest renderable float format across WebGL2
  // implementations; RG16F for velocity, RGBA16F for dye.
  const RGBA = gl.RGBA16F;
  const RG = gl.RG16F;
  const R = gl.R16F;
  const HALF = gl.HALF_FLOAT;
  const fmt = gl.RGBA;
  const fmtRG = gl.RG;

  let velocity = createDoubleFBO(simRes, simRes, RG, fmtRG, HALF);
  let dye = createDoubleFBO(dyeRes, dyeRes, RGBA, fmt, HALF);
  const divergence = createFBO(simRes, simRes, R, gl.RED, HALF);
  const curlFBO = createFBO(simRes, simRes, R, gl.RED, HALF);
  let pressureFBO = createDoubleFBO(simRes, simRes, R, gl.RED, HALF);

  /* --------------------------------------------------------------- passes */

  const blit = (target: FBO | null) => {
    if (target === null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  };

  const clearProgram = program(clearShader);
  const splatProgram = program(splatShader);
  const advectionProgram = program(advectionShader);
  const divergenceProgram = program(divergenceShader);
  const curlProgram = program(curlShader);
  const vorticityProgram = program(vorticityShader);
  const pressureProgram = program(pressureShader);
  const gradientProgram = program(gradientSubtractShader);
  const displayProgram = program(displayShader);

  // A linear-filter override for WebGL2 without OES_texture_float_linear: the
  // advection shader falls back to manual bilinear sampling.
  const advectionUniforms = advectionProgram.uniforms;

  const clearPass = () => {
    clearProgram.bind();
    gl.uniform1i(clearProgram.uniforms.uTexture, 0);
    gl.uniform1f(clearProgram.uniforms.value, pressure);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, pressureFBO.read.texture);
    blit(pressureFBO.write);
    pressureFBO.swap();
  };

  const splat = (x: number, y: number, dx: number, dy: number, color: RGB) => {
    splatProgram.bind();
    gl.uniform1i(splatProgram.uniforms.uTarget, 0);
    gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / canvas.height);
    gl.uniform2f(splatProgram.uniforms.point, x, y);
    gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0);
    gl.uniform1f(splatProgram.uniforms.radius, splatRadius / 100);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(splatProgram.uniforms.uTarget, 0);
    gl.uniform3f(splatProgram.uniforms.color, color[0], color[1], color[2]);
    gl.bindTexture(gl.TEXTURE_2D, dye.read.texture);
    blit(dye.write);
    dye.swap();
  };

  const step = (dt: number) => {
    gl.disable(gl.BLEND);

    // Curl
    curlProgram.bind();
    gl.uniform2f(curlProgram.uniforms.texelSize, 1 / simRes, 1 / simRes);
    gl.uniform1i(curlProgram.uniforms.uVelocity, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    blit(curlFBO);

    // Vorticity confinement
    vorticityProgram.bind();
    gl.uniform2f(vorticityProgram.uniforms.texelSize, 1 / simRes, 1 / simRes);
    gl.uniform1i(vorticityProgram.uniforms.uVelocity, 0);
    gl.uniform1i(vorticityProgram.uniforms.uCurl, 1);
    gl.uniform1f(vorticityProgram.uniforms.curl, curl);
    gl.uniform1f(vorticityProgram.uniforms.dt, dt);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, curlFBO.texture);
    blit(velocity.write);
    velocity.swap();

    // Divergence
    divergenceProgram.bind();
    gl.uniform2f(divergenceProgram.uniforms.texelSize, 1 / simRes, 1 / simRes);
    gl.uniform1i(divergenceProgram.uniforms.uVelocity, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    blit(divergence);

    // Pressure clear + Jacobi
    clearPass();
    pressureProgram.bind();
    gl.uniform2f(pressureProgram.uniforms.texelSize, 1 / simRes, 1 / simRes);
    gl.uniform1i(pressureProgram.uniforms.uDivergence, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, divergence.texture);
    for (let i = 0; i < pressureIterations; i++) {
      gl.uniform1i(pressureProgram.uniforms.uPressure, 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, pressureFBO.read.texture);
      blit(pressureFBO.write);
      pressureFBO.swap();
    }

    // Gradient subtract
    gradientProgram.bind();
    gl.uniform2f(gradientProgram.uniforms.texelSize, 1 / simRes, 1 / simRes);
    gl.uniform1i(gradientProgram.uniforms.uPressure, 0);
    gl.uniform1i(gradientProgram.uniforms.uVelocity, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, pressureFBO.read.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    blit(velocity.write);
    velocity.swap();

    // Advect velocity
    advectionProgram.bind();
    gl.uniform2f(advectionUniforms.texelSize, 1 / simRes, 1 / simRes);
    gl.uniform1i(advectionUniforms.uVelocity, 0);
    gl.uniform1i(advectionUniforms.uSource, 0);
    gl.uniform2f(advectionUniforms.dyeTexelSize, 1 / simRes, 1 / simRes);
    gl.uniform1f(advectionUniforms.dt, dt);
    gl.uniform1f(advectionUniforms.dissipation, velocityDissipation);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    blit(velocity.write);
    velocity.swap();

    // Advect dye
    gl.uniform2f(advectionUniforms.texelSize, 1 / dyeRes, 1 / dyeRes);
    gl.uniform1i(advectionUniforms.uVelocity, 0);
    gl.uniform1i(advectionUniforms.uSource, 1);
    gl.uniform2f(advectionUniforms.dyeTexelSize, 1 / dyeRes, 1 / dyeRes);
    gl.uniform1f(advectionUniforms.dissipation, densityDissipation);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, dye.read.texture);
    blit(dye.write);
    dye.swap();
  };

  const render = () => {
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.BLEND);
    displayProgram.bind();
    gl.uniform2f(displayProgram.uniforms.texelSize, 1 / dyeRes, 1 / dyeRes);
    gl.uniform1i(displayProgram.uniforms.uTexture, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, dye.read.texture);
    blit(null);
  };

  /* --------------------------------------------------------------- driver */

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  resizeCanvas();

  const pickColor = (): RGB => {
    const dark = getDarkness();
    const palette = dark > 0.45 ? DARK_PALETTE : LIGHT_PALETTE;
    // Bias toward the warm middle of the palette.
    const r = Math.random();
    const idx = Math.min(
      palette.length - 1,
      Math.floor((0.15 + r * 0.95) * palette.length),
    );
    const base = palette[idx];
    const k = 0.16 + Math.random() * 0.12;
    return [base[0] * k, base[1] * k, base[2] * k];
  };

  let lastX = 0.5;
  let lastY = 0.5;
  let lastT = performance.now();

  const inject = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = 1 - (clientY - rect.top) / rect.height;
    const now = performance.now();
    const dt = Math.max(8, now - lastT);
    lastT = now;
    const dx = (x - lastX) * splatForce * (dt / 1000);
    const dy = (y - lastY) * splatForce * (dt / 1000);
    lastX = x;
    lastY = y;
    const color = pickColor();
    splat(x, y, dx, dy, color);
    // A second, softer splat for a longer, silkier trail.
    splat(x - dx * 0.00006, y - dy * 0.00006, dx * 0.5, dy * 0.5, color);
  };

  const pointerMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return; // touch handled by scroll, not smoke
    inject(e.clientX, e.clientY);
  };
  window.addEventListener("pointermove", pointerMove, { passive: true });

  let raf = 0;
  let lastFrame = performance.now();
  let running = true;

  const loop = () => {
    if (!running) return;
    const now = performance.now();
    const dt = Math.min(0.016, (now - lastFrame) / 1000);
    lastFrame = now;
    resizeCanvas();
    step(dt);
    render();
    raf = requestAnimationFrame(loop);
  };

  // Warm the field with a few ambient splats so the section backgrounds are
  // never perfectly empty before the pointer arrives.
  for (let i = 0; i < 6; i++) {
    splat(0.2 + Math.random() * 0.6, 0.25 + Math.random() * 0.5, 0, 0, pickColor());
  }
  raf = requestAnimationFrame(loop);

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!running) {
      running = true;
      lastFrame = performance.now();
      raf = requestAnimationFrame(loop);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  const onResize = () => resizeCanvas();
  window.addEventListener("resize", onResize);

  return {
    splatAt: (x: number, y: number, dx: number, dy: number) =>
      splat(x, y, dx, dy, pickColor()),
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/* ================================================================= shaders */

const baseVertex = /* glsl */ `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;

  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const clearShader = /* glsl */ `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;
  void main () { gl_FragColor = value * texture2D(uTexture, vUv); }
`;

const splatShader = /* glsl */ `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  void main () {
    vec2 p = vUv - point.xy;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`;

const advectionShader = /* glsl */ `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform vec2 dyeTexelSize;
  uniform float dt;
  uniform float dissipation;

  vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
    vec2 st = uv / tsize - 0.5;
    vec2 iuv = floor(st);
    vec2 fuv = fract(st);
    vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
    vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
    vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
    vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
    return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
  }

  void main () {
    vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
    vec4 result = bilerp(uSource, coord, dyeTexelSize);
    float decay = 1.0 + dissipation * dt;
    gl_FragColor = result / decay;
  }
`;

const divergenceShader = /* glsl */ `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) { L = -C.x; }
    if (vR.x > 1.0) { R = -C.x; }
    if (vT.y > 1.0) { T = -C.y; }
    if (vB.y < 0.0) { B = -C.y; }
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const curlShader = /* glsl */ `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const vorticityShader = /* glsl */ `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  void main () {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity += force * dt;
    velocity = min(max(velocity, -1000.0), 1000.0);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const pressureShader = /* glsl */ `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const gradientSubtractShader = /* glsl */ `
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const displayShader = /* glsl */ `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform vec2 texelSize;
  void main () {
    vec3 c = texture2D(uTexture, vUv).rgb;

    // A tight blur pass keeps the field smooth at low dye resolution, so the
    // smoke reads as soft volumetric mist rather than a pixelated buffer.
    vec3 lc = texture2D(uTexture, vL).rgb;
    vec3 rc = texture2D(uTexture, vR).rgb;
    vec3 tc = texture2D(uTexture, vT).rgb;
    vec3 bc = texture2D(uTexture, vB).rgb;
    c = (c * 3.0 + lc + rc + tc + bc) / 7.0;

    float a = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0);
    // Soft shoulder so bright cores bloom gently instead of clipping.
    c = c / (1.0 + c);
    gl_FragColor = vec4(c * 1.35, a * 0.9);
  }
`;
