/**
 * FIREBLAZE ORANGE MAGIC — the pointer-reactive energy field.
 *
 * This replaces the old GPU fluid "smoke". That effect drew near-black dye
 * (`pickColor()` scaled every colour down to 16–28%), tonemapped it with a
 * `c / (1 + c)` shoulder and then composited it with mismatched premultiplied
 * alpha — which is exactly why it read as dirty grey and muddy brown patches
 * over the cream page. There was no palette bug to tune away; the compositing
 * model was wrong.
 *
 * This engine is built the other way round. It is a compact Canvas-2D field
 * drawn with `globalCompositeOperation = "lighter"` (pure additive), so every
 * pixel it touches can only ever *add* warm light. It can never darken the
 * background, never leave a grey residue and never muddy the page — the failure
 * mode of the old effect simply does not exist here.
 *
 * Four layers, cleared and redrawn as one pass each frame:
 *
 *   1. Fluid energy  — soft orange mist that drifts on a curl field and
 *                      dissipates.
 *   2. Silky ribbons — a spring-followed trail drawn as a tapering run of
 *                      soft sprites, offset by a slow sine so it reads as a
 *                      ribbon rather than a line.
 *   3. Magical sparkles — short-lived golden pinpoints whose count scales with
 *                      pointer speed.
 *   4. Optical glow  — one warm halo pinned to the pointer.
 *
 * Everything is localised around recent pointer motion and fully dissolves
 * within ~0.6–1.2s of the pointer stopping, at which point the render loop
 * parks itself until the next move — an idle page costs nothing.
 *
 * Strict palette: only the warm Fireblaze family (see PALETTE). No grey, no
 * black, no brown, no blue, no rainbow.
 */

export type OrangeMagic = {
  destroy: () => void;
  /** Fire a small burst at a point — used for the very first reveal. */
  burst: (x: number, y: number) => void;
};

/* --------------------------------------------------------------- palette */

/** The only colours this effect is allowed to draw. */
const PALETTE = {
  ember: "#FF6B00",
  blaze: "#FF852B",
  gold: "#FFAA33",
  amber: "#FFC266",
  peach: "#FFD2A6",
  ivory: "#FFF4DF",
} as const;

/** Sprite tints, brightest core last — index picks the layer's warmth. */
const TINTS = [PALETTE.blaze, PALETTE.gold, PALETTE.amber, PALETTE.ivory];

/* ---------------------------------------------------------------- types */

type Sprite = HTMLCanvasElement;

type Mist = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  a: number;
  s: Sprite;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  a: number;
  s: Sprite;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Hex → rgba() string, so sprite gradients can fade without a colour parse. */
const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/**
 * A soft radial sprite. Pre-rendered once and blitted with `globalAlpha`, so
 * nothing is allocated per particle per frame — the whole effect is
 * `drawImage` calls and a couple of arithmetic loops.
 */
function makeSprite(hex: string): Sprite {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, hexA(hex, 1));
  grd.addColorStop(0.18, hexA(hex, 0.72));
  grd.addColorStop(0.5, hexA(hex, 0.16));
  grd.addColorStop(1, hexA(hex, 0));
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return c;
}

export function createOrangeMagic(
  canvas: HTMLCanvasElement,
  options: { lowPower?: boolean } = {},
): OrangeMagic | null {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;

  const lowPower = options.lowPower ?? false;

  const MAX_MIST = lowPower ? 26 : 64;
  const MAX_SPARK = lowPower ? 46 : 130;
  const TRAIL = lowPower ? 16 : 30;

  const SPRITES = TINTS.map(makeSprite);
  const SPARK_SPRITE = makeSprite(PALETTE.gold);
  const IVORY_SPRITE = makeSprite(PALETTE.ivory);

  const mist: Mist[] = [];
  const sparks: Spark[] = [];
  /** The spring-followed ribbon, newest first. */
  const trail: { x: number; y: number }[] = [];

  let headX = window.innerWidth / 2;
  let headY = window.innerHeight / 2;
  let targetX = headX;
  let targetY = headY;
  let prevX = headX;
  let prevY = headY;
  let speed = 0;
  /** Smoothed turn rate of the velocity direction — drives the vortex. */
  let turn = 0;
  let lastAngle = 0;
  let phase = 0;
  let idle = 0;
  let running = false;
  let raf = 0;
  let lastT = performance.now();
  let dpr = 1;

  const resize = () => {
    const next = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(canvas.clientWidth * next);
    const h = Math.floor(canvas.clientHeight * next);
    if (canvas.width !== w || canvas.height !== h || dpr !== next) {
      canvas.width = w;
      canvas.height = h;
      dpr = next;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "lighter";
  };
  resize();

  const addMist = (x: number, y: number, vx: number, vy: number, scale: number) => {
    if (mist.length >= MAX_MIST) mist.shift();
    const life = rand(560, 1120);
    mist.push({
      x,
      y,
      vx,
      vy,
      life,
      max: life,
      r: rand(54, 132) * scale,
      a: rand(0.05, 0.14),
      s: SPRITES[(Math.random() * SPRITES.length) | 0],
    });
  };

  const addSpark = (x: number, y: number, vx: number, vy: number, ivory: boolean) => {
    if (sparks.length >= MAX_SPARK) sparks.shift();
    const life = rand(280, 720);
    sparks.push({
      x,
      y,
      vx,
      vy,
      life,
      max: life,
      size: rand(6, 20) * (ivory ? 0.8 : 1),
      a: rand(0.5, 0.95),
      s: ivory ? IVORY_SPRITE : SPARK_SPRITE,
    });
  };

  /** Feed the pointer. Coordinates are viewport px; the canvas is fixed at 0,0. */
  const move = (x: number, y: number) => {
    targetX = x;
    targetY = y;
    start();
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return; // touch is a scroll gesture, not a pointer
    move(e.clientX, e.clientY);
  };

  const onDown = (e: PointerEvent) => {
    // A gentle bloom on press — localised, dissipates like everything else.
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2;
      addSpark(e.clientX, e.clientY, Math.cos(a) * rand(0.4, 1.6), Math.sin(a) * rand(0.4, 1.6), true);
    }
  };

  /* ------------------------------------------------------------- the loop */

  const frame = (now: number) => {
    const dtMs = Math.min(48, now - lastT);
    lastT = now;
    const dt = dtMs / 1000;
    phase += dt;

    // Spring the ribbon head toward the pointer — the only easing in the
    // system, and what turns raw pointer samples into silk.
    const k = 1 - Math.pow(0.0009, dt);
    const px = headX;
    const py = headY;
    headX += (targetX - headX) * k;
    headY += (targetY - headY) * k;

    const dx = headX - px;
    const dy = headY - py;
    const inst = Math.hypot(dx, dy) / Math.max(dt, 1e-4);
    speed += (inst - speed) * 0.2;

    // Turn rate: the angle change of the velocity, smoothed. High sustained
    // turn is a circle, which is what unlocks the vortex.
    if (Math.hypot(targetX - prevX, targetY - prevY) > 1.2) {
      const ang = Math.atan2(targetY - prevY, targetX - prevX);
      let d = ang - lastAngle;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      lastAngle = ang;
      turn += (Math.abs(d) / Math.max(dt, 1e-4) * 0.06 - turn) * 0.15;
    } else {
      turn *= 0.9;
    }
    prevX = targetX;
    prevY = targetY;

    const moving = speed > 1.6;
    if (moving || trail.length) idle = 0;
    else idle += dtMs;

    /* -------------------------------------------------- spawn by gesture */

    const sNorm = clamp(speed / 14, 0, 1);

    // Layer 1 — fluid energy. Favours slow movement, so a resting-ish pointer
    // breathes mist rather than hammering the same spot.
    if (Math.random() < 0.34 + (1 - sNorm) * 0.5) {
      const curl = Math.sin(headX * 0.004 + phase * 1.3) + Math.cos(headY * 0.005 - phase);
      addMist(
        headX + rand(-14, 14),
        headY + rand(-14, 14),
        dx * 0.05 + curl * 8 + rand(-4, 4),
        dy * 0.05 + Math.sin(phase + headX * 0.01) * 8 + rand(-4, 4),
        lowPower ? 1.1 : 1,
      );
    }

    // Layer 2 — the ribbon itself grows with movement; the trail array is the
    // ribbon, so nothing extra is spawned for it.
    if (trail.length === 0 || Math.hypot(headX - trail[0].x, headY - trail[0].y) > 2.4) {
      trail.unshift({ x: headX, y: headY });
      if (trail.length > TRAIL) trail.pop();
    }

    // Layer 3 — magical sparkles, along the segment travelled so fast moves
    // lay a continuous sprinkle rather than a dotted line.
    const nSparks = Math.random() < sNorm * 0.9 ? 1 + ((sNorm * 3) | 0) : Math.random() < 0.12 ? 1 : 0;
    for (let i = 0; i < nSparks; i++) {
      const t = Math.random();
      const sx = px + dx * t + rand(-8, 8);
      const sy = py + dy * t + rand(-8, 8);
      addSpark(
        sx,
        sy,
        dx * 0.12 + rand(-0.7, 0.7),
        dy * 0.12 + rand(-0.7, 0.7),
        Math.random() < 0.4,
      );
    }

    // The vortex: sustained circling spawns tangential sparks, which read as a
    // small rotating swirl around the pointer.
    if (turn > 0.55) {
      const ang = lastAngle + Math.PI / 2;
      addSpark(
        headX + Math.cos(ang) * 26,
        headY + Math.sin(ang) * 26,
        Math.cos(ang) * 1.3,
        Math.sin(ang) * 1.3,
        false,
      );
      addMist(headX, headY, Math.cos(ang) * 24, Math.sin(ang) * 24, 0.85);
    }

    /* ----------------------------------------------------------- render */

    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

    // Layer 1 — fluid energy.
    for (let i = mist.length - 1; i >= 0; i--) {
      const m = mist[i];
      m.life -= dtMs;
      if (m.life <= 0) {
        mist.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vx *= 0.96;
      m.vy *= 0.96;
      const lt = m.life / m.max;
      // Grow as it fades, so the mist blooms outward instead of shrinking away.
      const r = m.r * (1.5 - lt * 0.5);
      ctx.globalAlpha = m.a * lt * lt;
      ctx.drawImage(m.s, m.x - r, m.y - r, r * 2, r * 2);
    }

    // Layer 2 — silky ribbons. A run of tapering soft sprites offset by a slow
    // sine, so the path curls like an energy ribbon instead of a polyline.
    const n = trail.length;
    if (n > 2) {
      const fade = idle > 0 ? clamp(1 - idle / 900, 0, 1) : 1;
      const amp = 3.5 + sNorm * 7;
      for (let i = 1; i < n - 1; i++) {
        const t = i / (n - 1);
        const p = trail[i];
        const prev = trail[i - 1];
        const dirX = p.x - prev.x;
        const dirY = p.y - prev.y;
        const len = Math.hypot(dirX, dirY) || 1;
        // Perpendicular offset gives the ribbon its curl.
        const off = Math.sin(t * 4.4 + phase * 2.4) * amp * (1 - t);
        const ox = (-dirY / len) * off;
        const oy = (dirX / len) * off;
        const size = (10 + 34 * (1 - t)) * (1 + sNorm * 0.5);
        ctx.globalAlpha = Math.pow(1 - t, 1.6) * 0.5 * fade;
        const s = SPRITES[Math.min(SPRITES.length - 1, (1 - t) * 2.4) | 0];
        ctx.drawImage(s, p.x + ox - size / 2, p.y + oy - size / 2, size, size);
      }
      // Retract the ribbon when the pointer rests, so it dissolves rather than
      // freezing on screen.
      if (!moving) {
        if (trail.length > 1) trail.pop();
        if (trail.length > 1 && idle > 300) trail.pop();
      }
    }

    // Layer 3 — magical sparkles.
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dtMs;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt * 60;
      s.y += s.vy * dt * 60;
      s.vx *= 0.95;
      s.vy *= 0.95;
      const lt = s.life / s.max;
      const size = s.size * (0.4 + lt * 0.9);
      ctx.globalAlpha = s.a * lt;
      ctx.drawImage(s.s, s.x - size / 2, s.y - size / 2, size, size);
    }

    // Layer 4 — optical glow, one warm halo on the pointer. Only present while
    // there is still energy in the field, so the page is perfectly clean at rest.
    const alive = mist.length + sparks.length + trail.length;
    if (alive > 0) {
      const g = (168 + sNorm * 90) * (1 + turn * 0.4);
      ctx.globalAlpha = clamp(0.045 + sNorm * 0.06, 0, 0.14);
      ctx.drawImage(SPRITES[2], headX - g, headY - g, g * 2, g * 2);
    }

    ctx.globalAlpha = 1;

    // Park the loop once the field is empty and the pointer has been still for
    // a beat — the canvas is already cleared, so the page is spotless.
    if (alive === 0 && !moving && idle > 160) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (running) return;
    running = true;
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  };

  /* --------------------------------------------------------------- wiring */

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("resize", resize, { passive: true });

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else {
      start();
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  // A few motes to open the page with, so the field is never a bare canvas on
  // first load — they dissipate on their own if the pointer never arrives.
  for (let i = 0; i < 4; i++) {
    addMist(
      rand(0.25, 0.75) * window.innerWidth,
      rand(0.25, 0.7) * window.innerHeight,
      rand(-8, 8),
      rand(-8, 8),
      1,
    );
  }
  start();

  return {
    burst: (x: number, y: number) => {
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        addSpark(x, y, Math.cos(a) * rand(0.5, 1.8), Math.sin(a) * rand(0.5, 1.8), true);
      }
      addMist(x, y, 0, 0, 1.1);
      start();
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
