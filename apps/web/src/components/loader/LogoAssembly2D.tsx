"use client";

import { useEffect, useRef, type RefObject } from "react";
import { F_SEGMENTS, LOGO_BOX } from "@/lib/brand";
import type { LoaderAnim } from "./FragmentLogo";

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Lightweight variant of the intro for low-power devices: the exact same
 * assembly choreography, drawn with SVG transforms instead of a WebGL scene.
 * Same visual identity, a fraction of the cost.
 */
export default function LogoAssembly2D({
  anim,
}: {
  anim: RefObject<LoaderAnim>;
}) {
  const groupRef = useRef<SVGGElement | null>(null);
  const rects = useRef<(SVGRectElement | null)[]>([]);
  const glowRef = useRef<SVGCircleElement | null>(null);
  const sweepRef = useRef<SVGRectElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const centre = LOGO_BOX / 2;

    const loop = () => {
      const a = anim.current;
      if (a) {
        F_SEGMENTS.forEach((s, i) => {
          const el = rects.current[i];
          if (!el) return;

          const start = i * 0.115;
          const p = clamp01((a.assembly - start) / (1 - start * 0.55));
          const e = easeOutCubic(p);

          const ax = ((i * 2.399) % 1) * 2 - 1;
          const ay = ((i * 3.717) % 1) * 2 - 1;
          const dx = (1 - e) * ax * 150;
          const dy = (1 - e) * ay * 120;
          const rot = (1 - e) * ax * 42;

          const cx = s.x + s.w / 2;
          const cy = s.y + s.h / 2;
          el.setAttribute(
            "transform",
            `translate(${dx} ${dy}) rotate(${rot} ${cx} ${cy})`,
          );
          el.style.opacity = String(clamp01(a.ignition * 1.3) * (0.1 + e * 0.9));

          // energy pulse while the wave passes
          const wave = -30 + a.energy * 190;
          const hit = Math.max(0, 1 - Math.abs(cx - wave) / 34);
          const pulse = hit * hit * (1 - clamp01((a.lock - 0.15) * 1.2));
          el.style.filter = pulse > 0.02 ? `brightness(${1 + pulse * 1.1})` : "none";
        });

        if (glowRef.current) {
          const s = easeOutCubic(clamp01(a.ignition * 1.6)) * 26;
          glowRef.current.setAttribute("r", String(Math.max(0.001, s)));
          glowRef.current.style.opacity = String(
            clamp01(a.ignition) * (1 - clamp01((a.assembly - 0.6) * 3)),
          );
        }

        if (sweepRef.current) {
          const s = clamp01((a.lock - 0.35) / 0.65);
          sweepRef.current.setAttribute("x", String(-40 + s * 200));
          sweepRef.current.style.opacity = String(
            clamp01(a.lock * 2) * (1 - Math.abs(s - 0.5) * 0.9) * 0.9,
          );
        }

        if (groupRef.current) {
          const portal = a.portal;
          const k = 1 + Math.pow(portal, 2.2) * 26;
          groupRef.current.setAttribute(
            "transform",
            `translate(${centre} ${centre}) scale(${k}) translate(${-centre} ${-centre})`,
          );
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [anim]);

  return (
    <svg
      viewBox={`0 0 ${LOGO_BOX} ${LOGO_BOX}`}
      className="h-[42vmin] w-[42vmin] max-h-[280px] max-w-[280px]"
      role="img"
      aria-label="Fireblaze"
    >
      <defs>
        <radialGradient id="fb-ignite" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe6d2" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#ff852b" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#d92e19" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fb-seg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff5ee" />
          <stop offset="100%" stopColor="#ffd5bc" />
        </linearGradient>
      </defs>

      <circle ref={glowRef} cx="60" cy="60" r="0.001" fill="url(#fb-ignite)" />

      <g ref={groupRef}>
        {F_SEGMENTS.map((s, i) => (
          <rect
            key={i}
            ref={(el) => {
              rects.current[i] = el;
            }}
            x={s.x}
            y={s.y}
            width={s.w}
            height={s.h}
            fill="url(#fb-seg)"
            opacity={0}
          />
        ))}
        <rect
          ref={sweepRef}
          x={-40}
          y={6}
          width={10}
          height={106}
          fill="#ffe6d2"
          opacity={0}
        />
      </g>
    </svg>
  );
}
