import Image from "next/image";
import Reveal from "./motion/Reveal";

export default function MembersHero() {
  return (
    <section className="relative isolate h-[760px] w-full overflow-hidden text-white">
      <Image
        src="/images/members-hero-coast.jpg"
        alt="A private infinity pool on a clifftop terrace above the Amalfi Coast at golden hour"
        fill
        priority
        sizes="100vw"
        className="object-cover -z-10"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/65 via-black/35 to-black/70" />

      <div className="mx-auto flex h-full max-w-[1100px] flex-col items-center justify-center px-8 text-center">
        <Reveal className="flex flex-col items-center">
        <p className="mb-7 text-[11px] font-medium uppercase tracking-[0.45em] text-white/80">
          Members
        </p>
        <h1 className="font-display text-5xl leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
          Private Access to Journeys Few People Can Book
        </h1>

        <p className="mt-8 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
          The African Wanderlusts members receive access to curated travel
          experiences, priority planning, private invitations, and meaningful
          impact initiatives designed for clients who want more than a standard
          itinerary.
        </p>

        <a
          href="#membership-access"
          className="mt-12 inline-flex h-13 items-center justify-center border border-white/70 px-10 text-[11px] font-semibold uppercase tracking-[0.3em] text-white transition-all duration-700 hover:bg-white hover:text-[#1a1a1a]"
        >
          Explore Membership Access
        </a>
        </Reveal>
      </div>
    </section>
  );
}
