"use client";

import Image from "next/image";
import { useState } from "react";
import { products } from "@/data/content";
import { ArrowUpRight } from "./Icons";
import Reveal from "./motion/Reveal";

const filters = ["All", "Jewellery", "Fashion", "Home Décor"] as const;
type Filter = (typeof filters)[number];

export default function ShopGrid() {
  const [active, setActive] = useState<Filter>("All");

  const visible =
    active === "All"
      ? products
      : products.filter((p) => p.categoryGroup === active);

  return (
    <section className="mx-auto max-w-[1440px] px-8 py-14">
      {/* Filter pills */}
      <div className="mb-12 flex flex-wrap gap-3">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setActive(f)}
            className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
              active === f
                ? "border-[#1a1a1a] bg-[#1a1a1a] text-[#faf8f4]"
                : "border-[#1a1a1a]/20 bg-transparent text-[#1a1a1a] hover:border-[#1a1a1a]/50"
            }`}
          >
            {f}
          </button>
        ))}
        <span className="ml-auto self-center text-sm text-[#1a1a1a]/45">
          {visible.length} {visible.length === 1 ? "piece" : "pieces"}
        </span>
      </div>

      {/* Product grid */}
      <ul className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <li key={p.slug} className="group">
            <Reveal delay={(i % 3) * 0.1} className="flex flex-col gap-5">
            {/* Image */}
            <a
              href={`/craft-house/${p.slug}`}
              className="relative block aspect-square w-full overflow-hidden rounded-2xl bg-[#f0ece4]"
            >
              <Image
                src={p.image}
                alt={p.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </a>

            {/* Details */}
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/50">
                {p.category} · {p.origin}
              </p>

              <div className="flex items-start justify-between gap-4">
                <a
                  href={`/craft-house/${p.slug}`}
                  className="text-xl font-semibold tracking-tight text-[#1a1a1a] hover:underline hover:underline-offset-4"
                >
                  {p.name}
                </a>
                <span className="shrink-0 text-xl font-semibold tracking-tight text-[#1a1a1a]">
                  {p.price}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#1a1a1a]/60">
                {p.blurb}
              </p>

              <a
                href={`/craft-house/${p.slug}`}
                className="mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#1a1a1a]/80 px-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#1a1a1a] transition-colors hover:bg-[#1a1a1a] hover:text-[#faf8f4]"
              >
                View Piece
                <ArrowUpRight className="size-3" />
              </a>
            </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
