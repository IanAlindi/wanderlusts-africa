import { memberExperiences } from "@/data/content";
import { ArrowUpRight } from "./Icons";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";
import ParallaxImage from "./motion/ParallaxImage";

export default function MemberExperiences() {
  return (
    <section className="mx-auto max-w-[1440px] px-8 py-28">
      <SectionIntro
        eyebrow="Member-Only Experiences"
        heading="Quietly Curated."
        headingAccent="Held for Members."
        body="A small collection of experiences held off the public site and offered through membership only. Limited capacity. Personally arranged."
        action={{ label: "Enquire", href: "#giving-circle" }}
      />

      <ul className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {memberExperiences.map((e, i) => (
          <li key={e.title}>
            <Reveal delay={(i % 4) * 0.1} className="flex flex-col gap-6">
            <div className="zoom-frame relative aspect-square w-full overflow-hidden rounded-2xl">
              <ParallaxImage
                src={e.image}
                alt={e.title}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              />
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/55">
                Members Only
              </p>
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-semibold tracking-tight text-[#1a1a1a]">
                  {e.title}
                </h3>
                <a
                  href="#giving-circle"
                  aria-label={`Enquire about ${e.title}`}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[#1a1a1a]/80 text-[#1a1a1a] transition-colors hover:bg-[#1a1a1a] hover:text-[#faf8f4]"
                >
                  <ArrowUpRight className="size-3.5" />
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
