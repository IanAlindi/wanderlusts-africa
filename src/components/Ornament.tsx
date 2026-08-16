import Reveal from "./motion/Reveal";

/**
 * A quiet classical divider — hairlines flanking a small bronze diamond.
 * Used to give major sections room to breathe from one another.
 */
export default function Ornament() {
  return (
    <div className="mx-auto max-w-[1440px] px-8">
      <Reveal>
        <div className="flex items-center justify-center gap-5 py-4">
          <span className="h-px w-full max-w-[220px] bg-gradient-to-r from-transparent to-[#8c734b]/30" />
          <span className="flex items-center gap-2.5">
            <span className="block size-1 rotate-45 bg-[#8c734b]/40" />
            <span className="block size-[7px] rotate-45 border border-[#8c734b]/60" />
            <span className="block size-1 rotate-45 bg-[#8c734b]/40" />
          </span>
          <span className="h-px w-full max-w-[220px] bg-gradient-to-l from-transparent to-[#8c734b]/30" />
        </div>
      </Reveal>
    </div>
  );
}
