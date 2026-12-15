import { MemoryWall } from "@/components/gallery/MemoryWall";
import { SectionHead, SectionShell } from "./SectionShell";

/**
 * 12 — Real photography.
 *
 * A floating memory wall of genuine Fireblaze photographs — classroom
 * batches, events, workshops, campus sessions. Nothing is fabricated: every
 * frame resolves through <SmartImage />, so a slot with no supplied file shows
 * an honest placeholder naming the exact asset required, and each tile expands
 * into a full-screen gallery.
 */
export function Stories() {
  return (
    <SectionShell id="stories" index={12} phase={4}>
      <SectionHead
        index={12}
        eyebrow="Inside Fireblaze"
        title={
          <>
            The people, <span className="fire-text">in real frames.</span>
          </>
        }
        lede="Classrooms, demo days, workshops and campus sessions from across our Nagpur centres. Every photograph here is a real Fireblaze frame — published only with consent."
      />

      <MemoryWall />
    </SectionShell>
  );
}
