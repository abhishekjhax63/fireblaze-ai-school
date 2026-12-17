/**
 * FIREBLAZE REACTIVE ENERGY FIELD — the environment's answer to the pointer.
 *
 * This is not a cursor graphic. Nothing here follows the pointer around the
 * screen: the native cursor stays exactly as it is. Instead a procedural field
 * — tiny geometric nodes, delicate orange micro-lines, fine topographic
 * contours and precision crosshairs — sits quietly in the background and wakes
 * only in the region the pointer is passing through, then settles back.
 *
 * The whole effect is one Canvas 2D surface at a capped device pixel ratio.
 * The geometry is generated once per resize; each frame only re-projects the
 * small set of points inside the interaction radius. When the pointer rests and
 * the last wave has decayed the render loop parks itself, leaving one resting
 * frame on the canvas, so an idle page costs nothing.
 *
 * Section awareness: the caller swaps the mode (energy / connections /
 * topographic / editorial / optical / signal) as the active section changes, and
 * the per-layer weights ease between modes rather than snapping.
 *
 * Everything is imperative; nothing in this file touches React state.
 */

export type FieldMode =
  | "energy"
  | "connections"
  | "topographic"
  | "editorial"
  | "optical"
  | "signal";

export type EnergyFieldHandle = {
  destroy(): void;
  setMode(mode: FieldMode): void;
};

type RGB = [number, number, number];

/** §05 — the Fireblaze palette, and nothing else. */
const ORANGE: RGB = [255, 133, 43]; // #FF852B
const DEEP: RGB = [233, 86, 18]; // #E95612
const PEACH: RGB = [255, 208, 170]; // #FFD0AA

const TAU = Math.PI * 2;
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Deterministic value hash — stable geometry across reloads, no Math.random. */
function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Per-mode emphasis so a section changes how the field behaves, not just how
 *  bright it is. */
type Weights = {
  nodes: number;
  contours: number;
  lines: number;
  links: number;
  glow: number;
  sheen: number;
};

const MODE_WEIGHTS: Record<FieldMode, Weights> = {
  energy: { nodes: 1, contours: 0.34, lines: 0.5, links: 0, glow: 1, sheen: 0 },
  connections: { nodes: 0.9, contours: 0.24, lines: 0.4, links: 1, glow: 0.8, sheen: 0 },
  topographic: { nodes: 0.34, contours: 1, lines: 0.22, links: 0, glow: 0.5, sheen: 0 },
  editorial: { nodes: 0.24, contours: 0.36, lines: 0.2, links: 0, glow: 1, sheen: 0 },
  optical: { nodes: 0.52, contours: 0.3, lines: 0.36, links: 0, glow: 0.62, sheen: 1 },
  signal: { nodes: 0.72, contours: 0.2, lines: 0.32, links: 0.6, glow: 0.7, sheen: 0 },
};

type FieldNode = { x: number; y: number; r: number; kind: number };
type Link = { a: number; b: number };
type Contour = { xs: Float32Array; ys: Float32Array };
type Wave = { x: number; y: number; age: number };

const MAX_DPR = 1.5;

export function createEnergyField(
  canvas: HTMLCanvasElement,
  options: { density?: number; reduced?: boolean } = {},
): EnergyFieldHandle | null {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;

  const reduced = options.reduced === true;
  const densityScale = Math.min(1, Math.max(0.35, options.density ?? 1));

  let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  let w = window.innerWidth;
  let h = window.innerHeight;

  let nodes: FieldNode[] = [];
  let links: Link[] = [];
  let contours: Contour[] = [];
  let radius = 220;

  // Reusable per-frame projection buffers (avoid per-frame allocation).
  let projX = new Float32Array(0);
  let projY = new Float32Array(0);
  let projB = new Float32Array(0);
  let projS = new Float32Array(0);

  /* -------------------------------------------------------------- geometry */
  const build = () => {
    const target = Math.round(150 * densityScale);
    const cell = Math.max(
      92,
      Math.min(240, Math.sqrt((w * h) / Math.max(1, target))),
    );
    const cols = Math.ceil(w / cell) + 1;
    const rows = Math.ceil(h / cell) + 1;

    nodes = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const r1 = hash(i * 3 + 7, j * 5 + 11);
        const r2 = hash(i * 7 + 13, j * 11 + 3);
        const r3 = hash(i * 17 + 5, j * 2 + 29);
        nodes.push({
          x: i * cell + (r1 - 0.5) * cell * 0.82,
          y: j * cell + (r2 - 0.5) * cell * 0.82,
          r: 0.85 + r1 * 1.05,
          kind: r3 < 0.07 ? 1 : r3 < 0.15 ? 2 : 0, // crosshair / ring / dot
        });
      }
    }

    const idx = (i: number, j: number) => j * cols + i;
    links = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = idx(i, j);
        if (i < cols - 1 && hash(i * 2 + 1, j * 3 + 2) < 0.3) {
          links.push({ a, b: idx(i + 1, j) });
        }
        if (j < rows - 1 && hash(i * 5 + 4, j * 7 + 6) < 0.24) {
          links.push({ a, b: idx(i, j + 1) });
        }
      }
    }

    const gap = 104;
    const step = 34;
    const perLine = Math.ceil(w / step) + 1;
    const lineCount = Math.max(4, Math.ceil(h / gap) + 1);
    contours = [];
    for (let c = 0; c < lineCount; c++) {
      const y0 = c * gap + gap * 0.5;
      const amp = 12 + hash(c * 3 + 1, 5) * 20;
      const ph = hash(c * 7 + 2, 9) * TAU;
      const f = 0.0038 + hash(c * 11 + 3, 2) * 0.0042;
      const xs = new Float32Array(perLine);
      const ys = new Float32Array(perLine);
      for (let j = 0; j < perLine; j++) {
        const x = j * step;
        xs[j] = x;
        ys[j] =
          y0 +
          amp * Math.sin(x * f + ph) +
          amp * 0.45 * Math.sin(x * f * 2.3 + ph * 1.7);
      }
      contours.push({ xs, ys });
    }

    const n = nodes.length;
    projX = new Float32Array(n);
    projY = new Float32Array(n);
    projB = new Float32Array(n);
    projS = new Float32Array(n);

    radius = Math.max(150, Math.min(300, Math.min(w, h) * 0.3));
  };

  /* ----------------------------------------------------------------- state */
  let px = w * 0.5;
  let py = h * 0.5;
  let sx = px;
  let sy = py;
  let speed = 0;
  let dirX = 0;
  let dirY = 0;
  let presence = 0;
  let lastMove = -1e9;

  const waves: Wave[] = [
    { x: 0, y: 0, age: -1 },
    { x: 0, y: 0, age: -1 },
    { x: 0, y: 0, age: -1 },
  ];
  let waveIdx = 0;
  let lastWave = -1e9;

  const weights: Weights = { ...MODE_WEIGHTS.energy };
  let target: Weights = MODE_WEIGHTS.energy;

  let envGain = 0.85;
  let envTick = 0;

  let raf = 0;
  let lastTime = 0;
  let frames = 0;
  let frameCost = 0;

  /* ---------------------------------------------------------------- sizing */
  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    const cw = Math.max(1, Math.round(w * dpr));
    const ch = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    draw(false);
  };

  /* ----------------------------------------------------------- interaction */
  const spawnWave = (now: number) => {
    if (now - lastWave < 110) return;
    lastWave = now;
    const wv = waves[waveIdx];
    waveIdx = (waveIdx + 1) % waves.length;
    wv.x = px;
    wv.y = py;
    wv.age = 0;
  };

  let lastDirX = 0;
  let lastDirY = 0;

  /* Photographs and event posters opt out of the field with `data-field-quiet`.
     The environment still exists around them, but it does not light the image
     itself — the field just eases back to rest, so a photograph is read rather
     than lit. */
  const isQuiet = (target: EventTarget | null) =>
    Boolean((target as Element | null)?.closest?.("[data-field-quiet]"));

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    if (isQuiet(e.target)) {
      lastMove = -1e9;
      wake();
      return;
    }
    const now = performance.now();
    const nxp = e.clientX;
    const nyp = e.clientY;
    const vx = nxp - px;
    const vy = nyp - py;
    px = nxp;
    py = nyp;
    lastMove = now;

    const mag = Math.hypot(vx, vy);
    if (mag > 1e-3) {
      const ux = vx / mag;
      const uy = vy / mag;
      const dot = ux * lastDirX + uy * lastDirY;
      const cross = lastDirX * uy - lastDirY * ux;
      const turn = Math.abs(Math.atan2(cross, dot));
      lastDirX = ux;
      lastDirY = uy;
      // Sharp direction changes and fast flicks leave a travelling wave behind.
      if ((turn > 0.6 && mag > 6) || mag > 90) spawnWave(now);
    }
    wake();
  };

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    if (isQuiet(e.target)) return;
    lastMove = performance.now();
    spawnWave(lastMove);
    wake();
  };

  const onLeave = () => {
    lastMove = -1e9;
  };

  const onVisibility = () => {
    if (document.hidden) {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    } else if (presence > 0.008 || wavesAlive()) {
      wake();
    }
  };

  const wavesAlive = () => {
    for (const wv of waves) if (wv.age >= 0) return true;
    return false;
  };

  const weightsSettled = () => {
    const keys = Object.keys(weights) as (keyof Weights)[];
    for (const k of keys) if (Math.abs(weights[k] - target[k]) > 0.002) return false;
    return true;
  };

  const falloff = (x: number, y: number) => {
    const dx = x - sx;
    const dy = y - sy;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d >= radius) return 0;
    const t = 1 - d / radius;
    return t * t * (3 - 2 * t);
  };

  /* ----------------------------------------------------------------- draw */
  const draw = (active: boolean) => {
    ctx.clearRect(0, 0, w, h);

    const dm = Math.hypot(dirX, dirY) || 1;
    const ux = dirX / dm;
    const uy = dirY / dm;
    const upFlow = Math.max(0, -uy) * speed;
    const downFlow = Math.max(0, uy) * speed;

    /* --- project nodes --- */
    const n = nodes.length;
    for (let i = 0; i < n; i++) {
      const nd = nodes[i];
      let X = nd.x;
      let Y = nd.y;
      let bright = 0;
      let scale = 1;
      if (active) {
        const f = falloff(nd.x, nd.y);
        if (f > 0) {
          const dx = nd.x - sx;
          const dy = nd.y - sy;
          const d = Math.hypot(dx, dy) || 1;
          // Everything the pointer drives is scaled by `presence`, so as the
          // pointer settles the field eases back to its exact resting state
          // instead of freezing wherever it was abandoned.
          const fa = f * presence;
          // pointer direction displacement + radial expansion
          X += (dx / d) * fa * (7 + speed * 20) + ux * speed * 26 * fa;
          Y += (dy / d) * fa * (7 + speed * 20) + uy * speed * 26 * fa;
          // upward movement lifts and opens the field, downward presses it
          Y -= upFlow * fa * 18;
          Y += downFlow * fa * 11;
          bright = fa * (0.5 + 0.5 * speed);
          scale = 1 + fa * 0.7 + speed * fa * 0.6;
        }
        // travelling waves
        for (let k = 0; k < waves.length; k++) {
          const wv = waves[k];
          if (wv.age < 0) continue;
          const front = wv.age * 900;
          const dx = nd.x - wv.x;
          const dy = nd.y - wv.y;
          const dd = Math.hypot(dx, dy) || 1;
          const band =
            Math.exp(-Math.pow((dd - front) / 92, 2)) *
            Math.max(0, 1 - wv.age / 1.05);
          if (band > 0.01) {
            X += (dx / dd) * band * 15;
            Y += (dy / dd) * band * 15;
            bright += band * 1.2;
            scale += band * 0.5;
          }
        }
      }
      projX[i] = X;
      projY[i] = Y;
      projB[i] = bright;
      projS[i] = scale;
    }

    /* --- topographic contours --- */
    if (weights.contours > 0.01) {
      ctx.lineWidth = 1;
      for (let c = 0; c < contours.length; c++) {
        const co = contours[c];
        ctx.beginPath();
        for (let j = 0; j < co.xs.length; j++) {
          let x = co.xs[j];
          let y = co.ys[j];
          if (active) {
            const f = falloff(x, y);
            if (f > 0) {
              const dx = x - sx;
              const dy = y - sy;
              const d = Math.hypot(dx, dy) || 1;
              const push = f * presence * (8 + speed * 22);
              x += (dx / d) * push;
              y += (dy / d) * push;
            }
          }
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(ORANGE, 0.05 * weights.contours * (0.7 + envGain * 0.3));
        ctx.stroke();
      }
    }

    /* --- micro-lines --- */
    if (weights.lines > 0.01) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(DEEP, 0.05 * weights.lines);
      ctx.beginPath();
      for (let k = 0; k < links.length; k++) {
        const l = links[k];
        ctx.moveTo(projX[l.a], projY[l.a]);
        ctx.lineTo(projX[l.b], projY[l.b]);
      }
      ctx.stroke();
    }

    /* --- connections (mode) — nearby nodes briefly link near the pointer --- */
    if (weights.links > 0.01 && active && presence > 0.01) {
      const near: number[] = [];
      for (let i = 0; i < n; i++) {
        if (falloff(nodes[i].x, nodes[i].y) > 0.08) near.push(i);
      }
      const maxDist = Math.min(230, radius * 0.9);
      ctx.lineWidth = 1;
      for (let a = 0; a < near.length; a++) {
        for (let b = a + 1; b < near.length; b++) {
          const ia = near[a];
          const ib = near[b];
          const dx = nodes[ia].x - nodes[ib].x;
          const dy = nodes[ia].y - nodes[ib].y;
          const dd = Math.hypot(dx, dy);
          if (dd > maxDist) continue;
          const alpha =
            (1 - dd / maxDist) *
            0.3 *
            weights.links *
            presence *
            (projB[ia] + projB[ib]);
          if (alpha < 0.015) continue;
          ctx.strokeStyle = rgba(ORANGE, Math.min(0.42, alpha));
          ctx.beginPath();
          ctx.moveTo(projX[ia], projY[ia]);
          ctx.lineTo(projX[ib], projY[ib]);
          ctx.stroke();
        }
      }
    }

    /* --- nodes --- */
    if (weights.nodes > 0.01) {
      for (let i = 0; i < n; i++) {
        const nd = nodes[i];
        const X = projX[i];
        const Y = projY[i];
        const bright = projB[i];
        const base = 0.13 + bright * 0.62;
        const alpha = base * weights.nodes * (0.75 + envGain * 0.25);
        if (alpha < 0.012) continue;
        const r = nd.r * projS[i];
        ctx.fillStyle = rgba(bright > 0.08 ? ORANGE : DEEP, Math.min(0.62, alpha));
        ctx.beginPath();
        ctx.arc(X, Y, r, 0, TAU);
        ctx.fill();

        if (bright > 0.12) {
          if (nd.kind === 1) {
            // precision crosshair
            ctx.strokeStyle = rgba(ORANGE, Math.min(0.5, bright * 0.5));
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(X - 5, Y);
            ctx.lineTo(X + 5, Y);
            ctx.moveTo(X, Y - 5);
            ctx.lineTo(X, Y + 5);
            ctx.stroke();
          } else if (nd.kind === 2) {
            ctx.strokeStyle = rgba(PEACH, Math.min(0.4, bright * 0.45));
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(X, Y, 3.4 * projS[i], 0, TAU);
            ctx.stroke();
          }
        }
      }
    }

    /* --- directional illumination --- */
    if (weights.glow > 0.01 && presence > 0.01) {
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius * 1.15);
      const a = presence * weights.glow * envGain;
      g.addColorStop(0, rgba(ORANGE, 0.1 * a));
      g.addColorStop(0.5, rgba(DEEP, 0.05 * a));
      g.addColorStop(1, rgba(ORANGE, 0));
      ctx.fillStyle = g;
      ctx.fillRect(sx - radius * 1.15, sy - radius * 1.15, radius * 2.3, radius * 2.3);
    }

    /* --- optical sheen (mode) — a reflective band that tracks the pointer --- */
    if (weights.sheen > 0.01 && presence > 0.01) {
      const pos = clamp01(sx / Math.max(1, w));
      const g = ctx.createLinearGradient(0, 0, w, h);
      const a = presence * weights.sheen * 0.16 * envGain;
      g.addColorStop(clamp01(pos - 0.22), rgba(PEACH, 0));
      g.addColorStop(clamp01(pos), rgba(PEACH, a));
      g.addColorStop(clamp01(pos + 0.22), rgba(PEACH, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  };

  /* ------------------------------------------------------------------ loop */
  const frame = (now: number) => {
    raf = 0;
    const dt = lastTime ? Math.min(0.05, Math.max(0.0005, (now - lastTime) / 1000)) : 0.016;
    lastTime = now;

    // spring follow
    const k = 1 - Math.exp(-dt * 11);
    const prevX = sx;
    const prevY = sy;
    sx += (px - sx) * k;
    sy += (py - sy) * k;
    const velX = (sx - prevX) / dt;
    const velY = (sy - prevY) / dt;
    const travel = Math.hypot(velX, velY);
    speed += (Math.min(1, travel / 2600) - speed) * (1 - Math.exp(-dt * 12));

    if (travel > 1e-3) {
      dirX += (velX / travel - dirX) * 0.16;
      dirY += (velY / travel - dirY) * 0.16;
    }

    if (now - lastMove < 120) presence = Math.min(1, presence + dt * 8);
    else presence *= Math.pow(0.0012, dt);

    for (const wv of waves) {
      if (wv.age < 0) continue;
      wv.age += dt;
      if (wv.age > 1.05) wv.age = -1;
    }

    // ease the mode weights
    const keys = Object.keys(weights) as (keyof Weights)[];
    for (const key of keys) weights[key] += (target[key] - weights[key]) * (1 - Math.exp(-dt * 5));

    // environment gain (screen darkness) — read from the inline token (~5 Hz)
    if (envTick++ % 20 === 0) {
      const raw = parseFloat(
        document.documentElement.style.getPropertyValue("--env-darkness"),
      );
      if (Number.isFinite(raw)) envGain = 0.55 + 0.75 * clamp01(raw);
    }

    const active = presence > 0.008 || wavesAlive();
    draw(active);

    // adaptive resolution — shed a little DPR before we ever steal a frame
    frameCost += dt;
    if (++frames === 60) {
      const avg = (frameCost / frames) * 1000;
      if (avg > 22 && dpr > 0.8) {
        dpr = Math.max(0.8, dpr - 0.25);
        resize();
      }
      frames = 0;
      frameCost = 0;
    }

    if (active || !weightsSettled()) {
      raf = requestAnimationFrame(frame);
    } else {
      lastTime = 0; // park: the resting frame stays on the canvas
    }
  };

  function wake() {
    if (raf || reduced) return;
    lastTime = 0;
    raf = requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------- lifecycle */
  build();
  resize();

  if (!reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
  }

  return {
    setMode(mode: FieldMode) {
      target = MODE_WEIGHTS[mode];
      wake();
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      ctx.clearRect(0, 0, w, h);
    },
  };
}
