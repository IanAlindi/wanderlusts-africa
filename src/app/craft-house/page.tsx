import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import ShopGrid from "@/components/ShopGrid";
import Reveal from "@/components/motion/Reveal";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Craft House — Wanderlust Africa",
  description:
    "Hand-selected works by African artisans. Jewellery, fashion and home décor made to be carried home.",
};

export default function CraftHousePage() {
  return (
    <main className="bg-[#faf8f4]">
      <Nav />

      {/* Page header */}
      <section className="mx-auto max-w-[1440px] px-8 pb-0 pt-20">
        <Reveal>
        <p className="mb-4 font-script text-3xl lowercase text-[#a4633a]">
          the craft house
        </p>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h1 className="text-5xl font-semibold lowercase leading-tight tracking-tight text-[#1a1a1a] lg:text-6xl">
            Made to Be<br />
            <span className="text-[#a4633a]">Carried Home</span>
          </h1>
          <p className="max-w-md text-base leading-relaxed text-[#1a1a1a]/65 md:text-right">
            Every piece is made by African artisans and carries the story of its
            maker, place, and tradition. Real craft. Real heritage.
          </p>
        </div>
        <div className="mt-10 border-t border-[#1a1a1a]/10" />
        </Reveal>
      </section>

      <ShopGrid />

      <Footer />
    </main>
  );
}
