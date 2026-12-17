import { MemoryWall } from "@/components/gallery/MemoryWall";
import { SectionIndex, SectionLabel } from "@/components/ui/SectionLabel";
import { SectionShell } from "./SectionShell";

/**
 * 13 — The Fireblaze Experience.
 *
 * A compact editorial composition rather than a bento: a strong three-line
 * heading, two genuine Fireblaze photographs (a shared community moment and a
 * classroom milestone), and a slim strip of verified facts. Nothing is
 * fabricated — only frames with a real supplied file are shown, each opening
 * into a full-resolution viewer.
 */
export function Stories() {
  return (
    <SectionShell id="stories" index={13} phase={4}>
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="flex flex-wrap items-center gap-3" data-reveal>
          <SectionIndex index={13} total={15} />
          <span className="h-3 w-px bg-[var(--env-line)]" />
          <SectionLabel dot={false}>The Fireblaze Experience</SectionLabel>
        </div>

        <h2
          className="display mt-6 text-[clamp(2.1rem,5.4vw,3.55rem)] text-[var(--env-text)]"
          data-reveal="mask"
        >
          <span className="mask-inner">
            <span className="block">Real rooms.</span>
            <span className="block">Real sessions.</span>
            <span className="block fire-text">Real people.</span>
          </span>
        </h2>

        <p
          className="pretty mt-6 max-w-[56ch] text-[15px] leading-relaxed text-[var(--env-text-soft)]"
          data-reveal
        >
          Classrooms, expert sessions and community moments from across our
          Nagpur centres — every frame a genuine Fireblaze photograph, published
          only with consent.
        </p>
      </div>

      <MemoryWall />
    </SectionShell>
  );
}
