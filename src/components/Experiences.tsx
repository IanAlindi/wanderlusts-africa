import { experiences } from "@/data/content";
import { ArrowUpRight } from "./Icons";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";
import ParallaxImage from "./motion/ParallaxImage";

export default function Experiences() {
  return (
    <section id="experiences" className="mx-auto max-w-[1440px] px-8 py-28">
      <SectionIntro
        eyebrow="experiences"
        heading="Travel That Asks"
        headingAccent="Something of You"
        body="Six ways to move through the world with us. Each one is private by default, designed end-to-end, and led by people who live what they show you."
        action={{ label: "Read More", href: "#plan" }}
      />

      <ul className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {experiences.map((e, i) => (
          <li key={e.title}>
            <Reveal delay={(i % 3) * 0.12} className="flex flex-col gap-6">
              <div className="zoom-frame relative aspect-square w-full overflow-hidden rounded-2xl">
                <ParallaxImage
                  src={e.image}
                  alt={e.title}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-semibold lowercase tracking-tight text-[#1a1a1a]">
                    {e.title}
                  </h3>
                  <a
                    href="#plan"
                    aria-label={`Read more about ${e.title}`}
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#1a1a1a]/80 text-[#1a1a1a] transition-colors duration-500 hover:bg-[#1a1a1a] hover:text-[#faf8f4]"
                  >
                    <ArrowUpRight className="size-4" />
                  </a>
                </div>
                <p className="text-sm leading-relaxed text-[#1a1a1a]/65">
                  {e.description}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
