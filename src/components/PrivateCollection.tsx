import { ArrowUpRight } from "./Icons";
import Reveal from "./motion/Reveal";

export default function PrivateCollection() {
  return (
    <section className="mx-auto max-w-[1440px] px-8 py-28">
      <Reveal>
        <div className="border-t border-[#1a1a1a]/15 pt-16">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
                Member-Only Experiences
              </p>
              <h2 className="mt-8 font-serif text-[42px] leading-[1.06] tracking-tight text-[#1a1a1a] sm:text-5xl lg:text-[56px]">
                Quietly Curated.
                <br />
                <span className="italic text-[#1a1a1a]/40">
                  Shared in Private.
                </span>
              </h2>
            </div>

            <div className="flex flex-col items-start gap-8 lg:pt-4">
              <p className="max-w-md text-[15px] leading-relaxed text-[#1a1a1a]/70">
                A small collection of experiences is held entirely off this
                site — never listed, never advertised. Capacity is limited and
                each is personally arranged, so the collection is shared only
                with members who reach out to us directly.
              </p>
              <p className="max-w-md text-[15px] leading-relaxed text-[#1a1a1a]/70">
                Tell us what you have in mind and we will send the current
                collection, privately.
              </p>

              <div className="mt-2 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
                <a
                  href="/book"
                  className="inline-flex h-14 items-center justify-center bg-[#1a1a1a] px-12 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#faf8f4] transition-colors duration-700 hover:bg-[#8c734b]"
                >
                  Request Private Access
                </a>

                <a
                  href="/#experiences"
                  className="group inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#1a1a1a]"
                >
                  <span className="border-b border-[#1a1a1a]/25 pb-1 transition-colors duration-700 group-hover:border-[#8c734b] group-hover:text-[#8c734b]">
                    Explore Our Experiences
                  </span>
                  <ArrowUpRight className="size-3.5 transition-all duration-700 group-hover:translate-x-0.5 group-hover:text-[#8c734b]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
