import Reveal from "./motion/Reveal";

/**
 * A classical divider — hairlines flanking a bronze diamond motif.
 * Gives major sections room to breathe from one another.
 */
export default function Ornament() {
  return (
    <div className="mx-auto max-w-[1440px] px-8">
      <Reveal>
        <div className="flex items-center justify-center gap-7 py-16">
          <span className="h-px w-full max-w-[300px] bg-gradient-to-r from-transparent to-[#8c734b]/45" />
          <span className="flex shrink-0 items-center gap-3.5">
            <span className="block size-1.5 rotate-45 bg-[#8c734b]/55" />
            <span className="flex size-[18px] rotate-45 items-center justify-center border border-[#8c734b]">
              <span className="block size-[6px] bg-[#8c734b]" />
            </span>
            <span className="block size-1.5 rotate-45 bg-[#8c734b]/55" />
          </span>
          <span className="h-px w-full max-w-[300px] bg-gradient-to-l from-transparent to-[#8c734b]/45" />
        </div>
      </Reveal>
    </div>
  );
}
