import { MemoryWall } from "@/components/gallery/MemoryWall";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 13 — The Fireblaze Experience.
 *
 * A premium editorial bento of genuine Fireblaze photographs and event
 * posters — classroom batches, expert sessions, workshops, community. Nothing
 * is fabricated: only frames with a real supplied file are shown, each opening
 * into a full-resolution viewer. Photographs are cropped to a consistent frame;
 * event posters keep their own proportions so no text, date or QR code is lost.
 */
export function Stories() {
  return (
    <SectionShell id="stories" index={13} phase={4}>
      <SectionHead
        index={13}
        eyebrow="The Fireblaze Experience"
        title={
          <>
            Beyond the classroom.{" "}
            <span className="fire-text">
              Where potential meets opportunity.
            </span>
          </>
        }
        lede="Real rooms, real sessions, real people. Classrooms, expert talks, workshops and community moments from across our Nagpur centres — every frame a genuine Fireblaze photograph, published only with consent."
      />

      <MemoryWall />
    </SectionShell>
  );
}
