/**
 * Static Earth for reduced-motion and no-WebGL contexts.
 *
 * It is the same object — a blue, cloud-streaked planet with the Nagpur node —
 * drawn in SVG instead of WebGL so the page keeps its signature element without
 * any motion or GPU dependency.
 */
export default function GlobeFallback() {
  const meridians = [-0.72, -0.5, -0.26, 0, 0.26, 0.5, 0.72];
  const parallels = [-0.66, -0.36, 0, 0.36, 0.66];

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden
    >
      <svg
        viewBox="0 0 900 900"
        className="absolute right-[-14%] top-[42%] h-[96vmin] w-[96vmin] max-w-none -translate-y-1/2"
      >
        <defs>
          <radialGradient id="fb-earth-body" cx="34%" cy="30%" r="78%">
            <stop offset="0%" stopColor="#8fc4f5" />
            <stop offset="34%" stopColor="#3f79c9" />
            <stop offset="68%" stopColor="#1c3f7e" />
            <stop offset="100%" stopColor="#0a1c3d" />
          </radialGradient>
          <radialGradient id="fb-earth-glow" cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="#5aa0f0" stopOpacity="0" />
            <stop offset="100%" stopColor="#5aa0f0" stopOpacity="0.5" />
          </radialGradient>
          <clipPath id="fb-earth-clip">
            <circle cx="450" cy="450" r="300" />
          </clipPath>
        </defs>

        <circle cx="450" cy="450" r="360" fill="url(#fb-earth-glow)" />
        <circle cx="450" cy="450" r="300" fill="url(#fb-earth-body)" />

        {/* landmass hints */}
        <g clipPath="url(#fb-earth-clip)" fill="#2f6b4f" opacity="0.72">
          <path d="M300 300 q70 -40 140 -8 q60 28 40 96 q-18 60 -96 62 q-80 2 -100 -66 q-14 -52 16 -84z" />
          <path d="M470 210 q90 -20 150 34 q46 42 20 96 q-28 58 -110 44 q-70 -12 -78 -84 q-6 -60 18 -90z" />
          <path d="M560 470 q70 10 92 70 q18 52 -40 76 q-64 26 -104 -22 q-34 -42 4 -86 q26 -32 48 -38z" />
        </g>

        {/* graticule + atmosphere */}
        <g
          fill="none"
          stroke="rgba(226,240,255,0.28)"
          strokeWidth="1"
          clipPath="url(#fb-earth-clip)"
        >
          {meridians.map((m) => (
            <ellipse key={m} cx="450" cy="450" rx={Math.abs(300 * m) + 0.001} ry="300" />
          ))}
          {parallels.map((p) => (
            <ellipse
              key={p}
              cx="450"
              cy={450 + p * 300}
              rx={300 * Math.sqrt(1 - p * p)}
              ry={300 * 0.16}
            />
          ))}
        </g>

        {/* Nagpur node */}
        <g>
          <circle cx="556" cy="418" r="26" fill="#ff852b" opacity="0.24" />
          <circle cx="556" cy="418" r="12" fill="#ff852b" opacity="0.5" />
          <circle cx="556" cy="418" r="4.5" fill="#fff5ee" />
        </g>
      </svg>
    </div>
  );
}
