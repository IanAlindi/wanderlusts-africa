import { memberExperiences } from "@/data/content";
import { ArrowUpRight } from "./Icons";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";
import ParallaxImage from "./motion/ParallaxImage";

export default function MemberExperiences() {
  return (
    <section className="mx-auto max-w-[1440px] px-8 py-28">
      <SectionIntro
        eyebrow="member-only experiences"
        heading="Quietly Curated."
        headingAccent="Held for Members."
        body="A small collection of experiences held off the public site and offered through membership only. Limited capacity. Personally arranged."
        action={{ label: "Enquire", href: "#giving-circle" }}
      />

      <ul className="mt-20 grid grid-cols-1 gap-x-12 gap-y-20 lg:grid-cols-2">
        {memberExperiences.map((e, i) => (
          <li key={e.title}>
            <Reveal delay={(i % 2) * 0.12}>
              <article className="group flex flex-col">
                <div className="zoom-frame relative aspect-[3/2] w-full overflow-hidden">
                  <ParallaxImage
                    src={e.image}
                    alt={e.title}
                    sizes="(min-width: 1024px) 50vw, 100vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <span className="absolute left-6 top-6 text-[10px] font-medium uppercase tracking-[0.32em] text-white/85">
                    Members Only
                  </span>
                  <span className="absolute bottom-5 right-6 font-serif text-5xl italic text-white/85">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="mt-8 flex flex-col gap-4">
                  <h3 className="font-serif text-3xl leading-tight tracking-tight text-[#1a1a1a]">
                    {e.title}
                  </h3>
                  <p className="max-w-xl text-[15px] leading-relaxed text-[#1a1a1a]/65">
                    {e.description}
                  </p>
                  <a
                    href="#giving-circle"
                    aria-label={`Enquire about ${e.title}`}
                    className="group/link mt-1 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#1a1a1a]"
                  >
                    <span className="border-b border-[#1a1a1a]/25 pb-1 transition-colors duration-700 group-hover/link:border-[#8c734b] group-hover/link:text-[#8c734b]">
                      Enquire
                    </span>
                    <ArrowUpRight className="size-3.5 transition-all duration-700 group-hover/link:translate-x-0.5 group-hover/link:text-[#8c734b]" />
                  </a>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
