import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import Reveal from "@/components/motion/Reveal";
import DestinationPlanForm from "@/components/DestinationPlanForm";
import { destinations } from "@/data/content";

export function generateStaticParams() {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const d = destinations.find((x) => x.slug === slug);
  if (!d) return {};
  return {
    title: `${d.title} — The African Wanderlusts`,
    description: d.description,
  };
}

export default async function DestinationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = destinations.find((d) => d.slug === slug);
  if (!dest) notFound();

  const shortName = dest.title.split(",")[0].split(" — ")[0];
  const others = destinations.filter((d) => d.slug !== slug).slice(0, 3);
  // Worked out when the page is built, so server and browser agree on the list.
  const thisYear = new Date().getFullYear();
  const travelYears = [thisYear, thisYear + 1, thisYear + 2];

  return (
    <main className="bg-[#faf8f4]">
      <Nav />

      {/* Hero */}
      <section className="relative h-[68vh] min-h-[460px] w-full overflow-hidden text-white">
        <Image
          src={dest.image}
          alt={dest.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/55" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-8 pb-14">
          <nav className="mb-6 flex items-center gap-2 text-xs text-white/70">
            <a href="/" className="hover:text-white">Home</a>
            <span>/</span>
            <a href="/#destinations" className="hover:text-white">Destinations</a>
            <span>/</span>
            <span className="text-white">{shortName}</span>
          </nav>
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.4em] text-white/80">
            Featured Destination
          </p>
          <h1 className="max-w-3xl font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            {dest.title}
          </h1>
        </div>
      </section>

      {/* Info + form */}
      <section className="mx-auto max-w-[1440px] px-8 py-24">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_460px] lg:gap-20">

          {/* Left — information */}
          <div>
            <Reveal>
              <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
                The Place
              </p>
              <p className="mt-8 font-serif text-2xl leading-relaxed tracking-tight text-[#1a1a1a] sm:text-[28px]">
                {dest.longDescription}
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-14 border-t border-[#1a1a1a]/10 pt-10">
                <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
                  Journey Highlights
                </p>
                <ul className="mt-6 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
                  {dest.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-3 text-[15px] leading-relaxed text-[#1a1a1a]/75"
                    >
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#8c734b]" />
                      {h}
                    </li>
                  ))}
                </ul>

                <div className="mt-10 inline-flex flex-col gap-1">
                  <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#1a1a1a]/40">
                    Best Time to Travel
                  </span>
                  <span className="font-serif text-xl text-[#1a1a1a]">
                    {dest.bestTime}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right — form */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.15}>
              <h2 className="mb-6 font-serif text-3xl tracking-tight text-[#1a1a1a]">
                Plan your journey to {shortName}
              </h2>
              <DestinationPlanForm destination={shortName} travelYears={travelYears} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Other destinations */}
      <section className="mx-auto max-w-[1440px] px-8 pb-28">
        <div className="mb-10 flex items-end justify-between border-t border-[#1a1a1a]/10 pt-14">
          <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a]">
            Other Journeys
          </h2>
          <a href="/#destinations" className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#1a1a1a]/55 hover:text-[#8c734b]">
            View All
          </a>
        </div>

        <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug} className="group flex flex-col gap-5">
              <a
                href={`/destinations/${o.slug}`}
                className="zoom-frame relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#f0ece4]"
              >
                <Image
                  src={o.image}
                  alt={o.title}
                  fill
                  sizes="33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </a>
              <a
                href={`/destinations/${o.slug}`}
                className="font-serif text-xl tracking-tight text-[#1a1a1a] transition-colors duration-500 hover:text-[#8c734b]"
              >
                {o.title}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Footer />
    </main>
  );
}
