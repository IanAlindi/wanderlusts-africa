import Image from "next/image";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { ArrowUpRight } from "@/components/Icons";
import Reveal from "@/components/motion/Reveal";
import { products } from "@/data/content";
import type { Metadata } from "next";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) return {};
  return {
    title: `${product.name} — The Craft House · The African Wanderlusts`,
    description: product.blurb,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const related = products.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <main className="bg-[#faf8f4]">
      <Nav />

      {/* Breadcrumb */}
      <div className="mx-auto max-w-[1440px] px-8 pt-8">
        <nav className="flex items-center gap-2 text-xs text-[#1a1a1a]/45">
          <a href="/" className="hover:text-[#1a1a1a]">Home</a>
          <span>/</span>
          <a href="/craft-house" className="hover:text-[#1a1a1a]">The Craft House</a>
          <span>/</span>
          <span className="text-[#1a1a1a]">{product.name}</span>
        </nav>
      </div>

      {/* Product detail */}
      <section className="mx-auto max-w-[1440px] px-8 py-14">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">

          {/* Image */}
          <Reveal className="relative aspect-square w-full overflow-hidden rounded-3xl bg-[#f0ece4]">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </Reveal>

          {/* Info */}
          <Reveal delay={0.15} className="flex flex-col justify-center gap-8 lg:py-8">
            <div className="flex flex-col gap-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#1a1a1a]/50">
                {product.category}
              </p>
              <h1 className="font-serif text-4xl leading-tight tracking-tight text-[#1a1a1a] lg:text-5xl">
                {product.name}
              </h1>
              <p className="font-serif text-3xl tracking-tight text-[#1a1a1a]">
                {product.price}
              </p>
            </div>

            <div className="border-t border-[#1a1a1a]/10 pt-8">
              <p className="text-base leading-relaxed text-[#1a1a1a]/70">
                {product.description}
              </p>
            </div>

            {/* Provenance */}
            <div className="grid grid-cols-2 gap-6 rounded-2xl border border-[#1a1a1a]/10 bg-white/50 p-6">
              <div className="flex flex-col gap-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#1a1a1a]/40">
                  Origin
                </p>
                <p className="text-sm font-medium text-[#1a1a1a]">
                  {product.origin}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#1a1a1a]/40">
                  Materials
                </p>
                <p className="text-sm font-medium text-[#1a1a1a]">
                  {product.materials}
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="flex flex-col gap-4 sm:flex-row">
              <a
                href="/book"
                className="inline-flex h-13 flex-1 items-center justify-center gap-2 bg-[#1a1a1a] px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#faf8f4] transition-colors duration-700 hover:bg-[#8c734b]"
              >
                Enquire About This Piece
                <ArrowUpRight className="size-4" />
              </a>
              <a
                href="/craft-house"
                className="inline-flex h-13 items-center justify-center rounded-full border border-[#1a1a1a]/30 px-8 py-3 text-sm font-medium text-[#1a1a1a] transition-colors hover:border-[#1a1a1a]"
              >
                ← Browse All
              </a>
            </div>

            <p className="text-xs leading-relaxed text-[#1a1a1a]/40">
              Each piece is handmade and may vary slightly from the image shown.
              Enquiries are responded to within one business day.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Related products */}
      <section className="mx-auto max-w-[1440px] px-8 pb-24 pt-8">
        <div className="mb-10 flex items-end justify-between border-t border-[#1a1a1a]/10 pt-14">
          <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a]">
            You May Also Like
          </h2>
          <a
            href="/craft-house"
            className="text-sm text-[#1a1a1a]/55 hover:text-[#1a1a1a]"
          >
            View All →
          </a>
        </div>

        <ul className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-3">
          {related.map((r) => (
            <li key={r.slug} className="group flex flex-col gap-5">
              <a
                href={`/craft-house/${r.slug}`}
                className="relative block aspect-square w-full overflow-hidden rounded-2xl bg-[#f0ece4]"
              >
                <Image
                  src={r.image}
                  alt={r.name}
                  fill
                  sizes="33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </a>
              <div className="flex flex-col gap-1.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/50">
                  {r.category}
                </p>
                <div className="flex items-baseline justify-between gap-4">
                  <a
                    href={`/craft-house/${r.slug}`}
                    className="text-lg font-semibold tracking-tight text-[#1a1a1a] hover:underline hover:underline-offset-4"
                  >
                    {r.name}
                  </a>
                  <span className="shrink-0 text-lg font-semibold text-[#1a1a1a]">
                    {r.price}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Footer />
    </main>
  );
}
