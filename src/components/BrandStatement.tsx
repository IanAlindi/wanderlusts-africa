import Reveal from "./motion/Reveal";

export default function BrandStatement() {
  return (
    <section id="about" className="mx-auto max-w-[1100px] px-8 py-32 text-center">
      <Reveal>
        <p className="mb-10 font-serif text-base italic tracking-wide text-[#1a1a1a]/60">
          Wanderlust Africa
        </p>
        <p className="font-serif text-3xl leading-snug tracking-tight text-[#1a1a1a] sm:text-4xl lg:text-[44px]">
          Private African journeys, thoughtfully designed for travellers who
          want <span className="italic text-[#1a1a1a]/45">depth</span>,{" "}
          <span className="italic text-[#1a1a1a]/45">beauty</span> and{" "}
          <span className="italic text-[#1a1a1a]/45">meaning</span>.
        </p>
      </Reveal>
    </section>
  );
}
