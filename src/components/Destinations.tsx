import { destinations } from "@/data/content";
import { ArrowUpRight } from "./Icons";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";
import ParallaxImage from "./motion/ParallaxImage";

export default function Destinations() {
  return (
    <section id="destinations" className="mx-auto max-w-[1440px] px-8 py-28">
      <SectionIntro
        eyebrow="featured destinations"
        heading="Journeys Worth"
        headingAccent="Crossing the World For"
        body="Every destination we offer is chosen for more than beauty. It must carry story, atmosphere, cultural depth, and the kind of moments travellers remember years later."
        action={{ label: "Plan your journey", href: "/book" }}
      />

      <ul className="mt-20 flex flex-col gap-24">
        {destinations.map((d, i) => {
          const flipped = i % 2 === 1;
          return (
            <li key={d.title}>
              <Reveal>
                <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 lg:gap-16">
                  <div
                    className={`zoom-frame relative aspect-[4/3] w-full overflow-hidden rounded-3xl ${
                      flipped ? "md:order-2" : ""
                    }`}
                  >
                    <ParallaxImage
                      src={d.image}
                      alt={d.title}
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  </div>

                  <div
                    className={`flex flex-col items-start gap-5 ${
                      flipped ? "md:order-1 md:pr-8" : "md:pl-8"
                    }`}
                  >
                    <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
                      N° {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="font-serif text-3xl leading-tight tracking-tight text-[#1a1a1a] lg:text-4xl">
                      {d.title}
                    </h3>
                    <p className="max-w-md text-[15px] leading-relaxed text-[#1a1a1a]/70">
                      {d.description}
                    </p>
                    <a
                      href={`/destinations/${d.slug}`}
                      aria-label={`Plan a journey to ${d.title}`}
                      className="group mt-2 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#1a1a1a]"
                    >
                      <span className="border-b border-[#1a1a1a]/25 pb-1 transition-colors duration-700 group-hover:border-[#8c734b] group-hover:text-[#8c734b]">
                        Plan this journey
                      </span>
                      <ArrowUpRight className="size-3.5 transition-all duration-700 group-hover:translate-x-0.5 group-hover:text-[#8c734b]" />
                    </a>
                  </div>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
