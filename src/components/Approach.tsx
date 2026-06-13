import Reveal from "./motion/Reveal";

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
    <section className="mx-auto max-w-[1440px] px-8 py-28">
      <Reveal>
        <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
          Why Travel With Us
        </p>
        <h2 className="mt-8 max-w-3xl font-serif text-[42px] leading-[1.06] tracking-tight text-[#1a1a1a] sm:text-5xl lg:text-[60px]">
          The difference is in
          <span className="italic text-[#1a1a1a]/40"> how we travel</span>
        </h2>
      </Reveal>

      <ul className="mt-20 grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p, i) => (
          <li key={p.title}>
            <Reveal delay={(i % 4) * 0.1} className="flex flex-col gap-5 border-t border-[#1a1a1a]/15 pt-6">
              <span className="font-serif text-2xl italic text-[#8c734b]">
                0{i + 1}
              </span>
              <h3 className="font-serif text-2xl leading-tight tracking-tight text-[#1a1a1a]">
                {p.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#1a1a1a]/65">
                {p.body}
              </p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
