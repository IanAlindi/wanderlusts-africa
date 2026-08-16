import Reveal from "./motion/Reveal";
import ParallaxImage from "./motion/ParallaxImage";

const pillars = [
  {
    title: "Privately Guided",
    body: "Never grouped, never scripted. Every journey is yours alone, led by people who live what they show you.",
  },
  {
    title: "Designed End-to-End",
    body: "From the first enquiry to the final transfer, one team and a single point of contact handle every detail.",
  },
  {
    title: "Local Expertise",
    body: "Guides, hosts and trackers who know the land by instinct — and open doors that stay closed to others.",
  },
  {
    title: "Concierge Support",
    body: "Reachable across time zones throughout your journey, ready to adjust the moment plans change.",
  },
];

export default function Approach() {
  return (
    <section className="bg-[#f2ece1] py-28 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-24">

          {/* Left — atmospheric image */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="zoom-frame relative aspect-square w-full overflow-hidden">
              <ParallaxImage
                src="/images/approach-jet.jpg"
                alt="A private jet banking over mountains and glacial lakes at golden hour"
                sizes="(min-width: 1024px) 42vw, 100vw"
              />
            </div>
            <p className="mt-6 max-w-xs font-serif text-lg italic leading-relaxed text-[#1a1a1a]/45">
              Every detail considered long before you arrive.
            </p>
          </div>

          {/* Right — the pillars */}
          <div>
            <Reveal>
              <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
                Why Travel With Us
              </p>
              <h2 className="mt-8 font-serif text-[42px] leading-[1.06] tracking-tight text-[#1a1a1a] sm:text-5xl lg:text-[56px]">
                The difference is in
                <span className="italic text-[#1a1a1a]/40"> how we travel</span>
              </h2>
            </Reveal>

            <ul className="mt-16 flex flex-col">
              {pillars.map((p, i) => (
                <li key={p.title}>
                  <Reveal delay={0.08 * i}>
                    <div className="flex gap-8 border-t border-[#1a1a1a]/15 py-9">
                      <span className="mt-1 shrink-0 font-serif text-xl italic text-[#8c734b]">
                        0{i + 1}
                      </span>
                      <div className="flex flex-col gap-3">
                        <h3 className="font-serif text-[26px] leading-tight tracking-tight text-[#1a1a1a]">
                          {p.title}
                        </h3>
                        <p className="max-w-lg text-[15px] leading-relaxed text-[#1a1a1a]/65">
                          {p.body}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </section>
  );
}
