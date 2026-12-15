/**
 * Static Earth for reduced-motion and no-WebGL contexts.
 *
 * Same object as the WebGL planet, drawn with SVG: a photographed-looking
 * ocean-and-continent globe with a soft terminator, city lights that come up as
 * the interface darkens, and a genuinely thin atmospheric limb — a hairline of
 * blurred light, never a painted blue disc or a ring around the planet.
 *
 * It is timed by the very same CSS custom properties that <Environment />
 * writes to <html> every frame, so the fallback still performs the whole
 * daylight → golden hour → sunset → blue hour → night → deep space → sunrise
 * journey as the page scrolls. It just does it without a single shader.
 */

const MERIDIANS = [-0.72, -0.5, -0.26, 0, 0.26, 0.5, 0.72];
const PARALLELS = [-0.66, -0.36, 0, 0.36, 0.66];

/** Deterministic city lights — a fixed seed keeps SSR and hydration identical. */
const LIGHTS = (() => {
  let seed = 20261215;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const out: [number, number, number][] = [];
  while (out.length < 54) {
    const x = rnd() * 2 - 1;
    const y = rnd() * 2 - 1;
    if (x * x + y * y > 0.82) continue;
    out.push([300 + x * 236, 300 + y * 236, 0.8 + rnd() * 1.6]);
  }
  return out;
})();

export default function GlobeFallback() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden
    >
      <div className="absolute right-[-26%] top-[58%] h-[64vmin] w-[64vmin] max-w-none -translate-y-1/2 sm:right-[-14%] sm:top-[50%] sm:h-[78vmin] sm:w-[78vmin] lg:right-[-6%] lg:h-[88vmin] lg:w-[88vmin]">
        <svg viewBox="0 0 600 600" className="h-full w-full">
          <defs>
            <radialGradient id="fb-earth" cx="34%" cy="28%" r="80%">
              <stop offset="0%" stopColor="#a8d4f7" />
              <stop offset="30%" stopColor="#4c86cf" />
              <stop offset="64%" stopColor="#1f4a8c" />
              <stop offset="100%" stopColor="#0a1c3d" />
            </radialGradient>
            <linearGradient id="fb-land" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#529263" />
              <stop offset="100%" stopColor="#2b5a41" />
            </linearGradient>
            {/* Soft terminator: shadow deepens away from the lit hemisphere. */}
            <radialGradient id="fb-night" cx="74%" cy="26%" r="92%">
              <stop offset="0%" stopColor="#060b1e" stopOpacity="0.22" />
              <stop offset="52%" stopColor="#04081a" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#02040c" stopOpacity="1" />
            </radialGradient>
            <filter id="fb-soft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <clipPath id="fb-disc">
              <circle cx="300" cy="300" r="240" />
            </clipPath>
          </defs>

          {/* The limb: one hairline stroke, blurred. No halo, no ring. */}
          <circle
            cx="300"
            cy="300"
            r="240.8"
            fill="none"
            stroke="var(--env-glow-mid)"
            strokeWidth="2.4"
            filter="url(#fb-soft)"
            style={{ opacity: "calc(0.55 - var(--env-darkness, 0) * 0.2)" }}
          />

          <circle cx="300" cy="300" r="240" fill="url(#fb-earth)" />

          <g
            clipPath="url(#fb-disc)"
            transform="translate(300 300) scale(0.8) translate(-450 -450)"
          >
            {/* landmasses */}
            <g
              fill="url(#fb-land)"
              style={{ opacity: "calc(0.94 - var(--env-darkness, 0) * 0.6)" }}
            >
              <path d="M300 300 q70 -40 140 -8 q60 28 40 96 q-18 60 -96 62 q-80 2 -100 -66 q-14 -52 16 -84z" />
              <path d="M470 210 q90 -20 150 34 q46 42 20 96 q-28 58 -110 44 q-70 -12 -78 -84 q-6 -60 18 -90z" />
              <path d="M560 470 q70 10 92 70 q18 52 -40 76 q-64 26 -104 -22 q-34 -42 4 -86 q26 -32 48 -38z" />
              <path d="M330 170 q60 -18 96 22 q30 36 -6 70 q-42 38 -92 10 q-44 -26 -22 -64 q10 -18 24 -38z" />
            </g>

            {/* graticule */}
            <g
              fill="none"
              stroke="rgba(226,240,255,0.2)"
              strokeWidth="1"
              style={{ opacity: "calc(1 - var(--env-darkness, 0) * 0.65)" }}
            >
              {MERIDIANS.map((m) => (
                <ellipse
                  key={m}
                  cx="450"
                  cy="450"
                  rx={Math.abs(300 * m) + 0.001}
                  ry="300"
                />
              ))}
              {PARALLELS.map((p) => (
                <ellipse
                  key={p}
                  cx="450"
                  cy={450 + p * 300}
                  rx={300 * Math.sqrt(1 - p * p)}
                  ry={300 * 0.16}
                />
              ))}
            </g>
          </g>

          {/* night side */}
          <circle
            cx="300"
            cy="300"
            r="240"
            fill="url(#fb-night)"
            style={{ opacity: "var(--env-darkness, 0)" }}
          />

          {/* city lights, clipped to the disc */}
          <g clipPath="url(#fb-disc)">
            <g
              fill="#ffd7a0"
              style={{ opacity: "calc(var(--env-darkness, 0) * 0.95)" }}
            >
              {LIGHTS.map(([x, y, r], i) => (
                <circle key={i} cx={x} cy={y} r={r} />
              ))}
            </g>
          </g>

          {/* Nagpur */}
          <circle
            cx="415"
            cy="322"
            r="18"
            fill="var(--env-accent)"
            style={{ opacity: "calc(0.18 + var(--env-warmth, 0) * 0.3)" }}
          />
          <circle cx="415" cy="322" r="3.4" fill="#fff5ee" />
        </svg>
      </div>
    </div>
  );
}
