/**
 * Static globe for reduced-motion and no-WebGL contexts.
 *
 * It is the same object — a wireframed planet with the Nagpur node — drawn in
 * SVG instead of WebGL so the page keeps its signature element without any
 * motion or GPU dependency.
 */
export default function GlobeFallback() {
  const meridians = [-0.72, -0.5, -0.26, 0, 0.26, 0.5, 0.72];
  const parallels = [-0.66, -0.36, 0, 0.36, 0.66];

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] grid place-items-center overflow-hidden"
      aria-hidden
    >
      <svg
        viewBox="0 0 600 600"
        className="h-[118vmin] w-[118vmin] max-w-none translate-y-[8%]"
      >
        <defs>
          <radialGradient id="fb-globe-core" cx="42%" cy="34%" r="72%">
            <stop offset="0%" stopColor="#fff5ee" stopOpacity="0.95" />
            <stop offset="38%" stopColor="#ffd5bc" stopOpacity="0.9" />
            <stop offset="72%" stopColor="#ff852b" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#d92e19" stopOpacity="1" />
          </radialGradient>
          <radialGradient id="fb-globe-glow" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#ff591f" stopOpacity="0" />
            <stop offset="100%" stopColor="#ff591f" stopOpacity="0.35" />
          </radialGradient>
        </defs>

        <circle cx="300" cy="300" r="300" fill="url(#fb-globe-glow)" />
        <circle cx="300" cy="300" r="252" fill="url(#fb-globe-core)" />

        <g
          fill="none"
          stroke="rgba(16,12,11,0.28)"
          strokeWidth="1"
          clipPath="circle(252px at 300px 300px)"
        >
          {meridians.map((m) => (
            <ellipse key={m} cx="300" cy="300" rx={Math.abs(252 * m) + 0.001} ry="252" />
          ))}
          {parallels.map((p) => (
            <ellipse
              key={p}
              cx="300"
              cy={300 + p * 252}
              rx={252 * Math.sqrt(1 - p * p)}
              ry={252 * 0.16}
            />
          ))}
        </g>

        {/* Nagpur node */}
        <g>
          <circle cx="358" cy="268" r="30" fill="#ff852b" opacity="0.22" />
          <circle cx="358" cy="268" r="14" fill="#ff852b" opacity="0.4" />
          <circle cx="358" cy="268" r="5.5" fill="#fff5ee" />
        </g>
      </svg>
    </div>
  );
}
