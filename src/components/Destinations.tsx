import { destinations } from "@/data/content";
import { ArrowUpRight } from "./Icons";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";
import ParallaxImage from "./motion/ParallaxImage";

export default function Destinations() {
  return (
    <section id="destinations" className="mx-auto max-w-[1440px] px-8 py-28">
      <SectionIntro
        eyebrow="Featured Destinations"
        heading="Journeys Worth Crossing"
        headingAccent="the World For"
        body="Every destination we offer is chosen for more than beauty. It must carry story, atmosphere, cultural depth, and the kind of moments travellers remember years later."
        action={{ label: "Read More", href: "#plan" }}
      />

      <ul className="mt-16 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((d, i) => {
          const featured = i === 0;
          return (
            <li key={d.title} className={featured ? "sm:col-span-2" : ""}>
              <Reveal delay={(i % 3) * 0.12} className="flex flex-col gap-6">
                <div
                  className={`zoom-frame relative w-full overflow-hidden rounded-2xl ${
                    featured
                      ? "aspect-square sm:aspect-[2.05/1]"
                      : "aspect-square"
                  }`}
                >
                  <ParallaxImage
                    src={d.image}
                    alt={d.title}
                    sizes={
                      featured
                        ? "(min-width: 1024px) 66vw, 100vw"
                        : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    }
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-xl font-semibold tracking-tight text-[#1a1a1a]">
                      {d.title}
                    </h3>
                    <a
                      href="#plan"
                      aria-label={`Plan a journey to ${d.title}`}
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#1a1a1a]/80 text-[#1a1a1a] transition-colors duration-500 hover:bg-[#1a1a1a] hover:text-[#faf8f4]"
                    >
                      <ArrowUpRight className="size-4" />
                    </a>
                  </div>
                  <p className="text-sm leading-relaxed text-[#1a1a1a]/65">
                    {d.description}
                  </p>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
