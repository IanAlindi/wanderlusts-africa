import Image from "next/image";
import Reveal from "./motion/Reveal";

export default function MembersHero() {
  return (
    <section className="relative isolate h-[760px] w-full overflow-hidden text-white">
      <Image
        src="/images/members-hero.jpg"
        alt="Private members-only retreat at golden hour"
        fill
        priority
        sizes="100vw"
        className="object-cover -z-10"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/25 to-black/55" />

      <div className="mx-auto flex h-full max-w-[1100px] flex-col items-center justify-center px-8 text-center">
        <Reveal className="flex flex-col items-center">
        <p className="mb-5 font-script text-3xl lowercase text-white/90 sm:text-4xl">
          members
        </p>
        <h1 className="text-5xl font-semibold lowercase leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
          Private Access to Journeys Few People Can Book
        </h1>

        <p className="mt-8 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
          Wanderlust members receive access to curated travel experiences,
          priority planning, private invitations, and meaningful impact
          initiatives designed for clients who want more than a standard
          itinerary.
        </p>

        <a
          href="#membership-access"
          className="mt-10 inline-flex h-12 items-center justify-center rounded-full bg-[#a4633a] px-8 text-sm font-medium text-white shadow-lg shadow-black/10 transition-all duration-500 hover:scale-[1.02] hover:bg-[#8f5430] sm:text-base"
        >
          Explore Membership Access
        </a>
        </Reveal>
      </div>
    </section>
  );
}
