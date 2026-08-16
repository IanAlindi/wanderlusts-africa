import Reveal from "./motion/Reveal";
import { testimonials } from "@/data/content";

export default function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section className="bg-[#f2ece1] py-28">
      <div className="mx-auto max-w-[1440px] px-8">
        <Reveal>
          <p className="text-center text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
            In Their Words
          </p>
          <h2 className="mx-auto mt-8 max-w-2xl text-center font-serif text-[38px] leading-[1.1] tracking-tight text-[#1a1a1a] sm:text-5xl">
            Journeys, as told by
            <span className="italic text-[#1a1a1a]/40"> those who took them</span>
          </h2>
        </Reveal>

        <ul className="mt-20 grid grid-cols-1 gap-x-12 gap-y-16 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <li key={t.name}>
              <Reveal delay={(i % 3) * 0.12}>
                <figure className="flex h-full flex-col">
                  <span
                    aria-hidden
                    className="font-serif text-5xl leading-none text-[#8c734b]/35"
                  >
                    &ldquo;
                  </span>
                  <blockquote className="mt-4 flex-1 font-serif text-lg leading-relaxed tracking-tight text-[#1a1a1a]/85">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-8 border-t border-[#1a1a1a]/15 pt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#1a1a1a]">
                      {t.name}
                    </p>
                    <p className="mt-1.5 text-[13px] text-[#1a1a1a]/50">
                      {t.journey}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
