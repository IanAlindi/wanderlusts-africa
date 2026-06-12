import Image from "next/image";
import { products } from "@/data/content";
import SectionIntro from "./SectionIntro";

export default function CraftHouse() {
  return (
    <section id="shop" className="mx-auto max-w-[1440px] px-8 py-24">
      <SectionIntro
        eyebrow="The Craft House"
        heading="Take Home More"
        headingAccent="Than a Souvenir"
        body="Every piece is made by African artisans and carries the story of its maker, place, and tradition. Real craft. Real heritage. Made to be carried home."
        action={{ label: "View All", href: "/craft-house" }}
      />

      <ul className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <li key={p.name} className="flex flex-col gap-6">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
              <Image
                src={p.image}
                alt={p.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight text-[#1a1a1a]">
                  {p.name}
                </h3>
                <p className="text-xl font-semibold tracking-tight text-[#1a1a1a]">
                  {p.price}
                </p>
              </div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#1a1a1a]/55">
                {p.category}
              </p>
              <p className="text-sm leading-relaxed text-[#1a1a1a]/65">
                {p.blurb}
              </p>
              <a
                href={`/craft-house/${p.slug}`}
                className="mt-3 inline-flex h-11 items-center justify-center rounded-full border border-[#1a1a1a]/80 px-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#1a1a1a] transition-colors hover:bg-[#1a1a1a] hover:text-[#faf8f4]"
              >
                Buy Now
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
