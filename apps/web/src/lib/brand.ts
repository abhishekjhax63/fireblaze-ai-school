/**
 * Original Fireblaze logo geometry.
 *
 * The mark is a geometric, rectilinear "F" built from five rectangular
 * segments on a 120x120 grid. This exact geometry is reused in three places so
 * the brand never drifts:
 *   1. <FireblazeMark />     — inline SVG (sharp at any DPI)
 *   2. loader IntroLoader    — the five segments assemble in the logo animation
 *   3. favicon / app icon    — generated from the same rects
 *
 * Do not distort, re-space or re-proportion these segments.
 */

export type Segment = { x: number; y: number; w: number; h: number };

export const LOGO_BOX = 120;

export const F_SEGMENTS: Segment[] = [
  { x: 28, y: 22, w: 64, h: 15 }, // top bar
  { x: 28, y: 37, w: 22, h: 15 }, // stem 1
  { x: 28, y: 52, w: 46, h: 15 }, // middle bar
  { x: 28, y: 67, w: 22, h: 15 }, // stem 2
  { x: 28, y: 82, w: 22, h: 15 }, // stem 3
];

/** Each segment's destination offset from the mark's centre, in logo units. */
export function segmentOffsets() {
  const c = LOGO_BOX / 2;
  return F_SEGMENTS.map((s) => ({
    ...s,
    cx: s.x + s.w / 2 - c,
    cy: s.y + s.h / 2 - c,
  }));
}

export const BRAND = {
  name: "Fireblaze AI School",
  application: "Fireblaze Learn",
  tagline: "Ignite • Inspire • Innovate",
  founder: "Aniruddha Abhay Kalbande",
  founded: "31 October 2017",
  foundedYear: 2017,
  city: "Nagpur",
  state: "Maharashtra",
  country: "India",
  mission:
    "To empower 1 million+ global professionals with industry-leading technical expertise by 2030",
  vision:
    "To become the world's most trusted technical career ecosystem, where ambitious talent can master high-demand specializations regardless of background.",
  playStore:
    "https://play.google.com/store/apps/details?id=com.fireblazeaischool.student",
  website: "https://fireblazeaischool.in",
} as const;
