import HeroVideo from "./HeroVideo";

export default function Hero() {
  return (
    <section className="relative h-[820px] w-full overflow-hidden text-white">
      <HeroVideo />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/40 via-black/15 to-black/45" />

      <div className="relative z-20 mx-auto flex h-full max-w-[1100px] flex-col items-center justify-center px-8 text-center">
        <h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          Unforgettable Travel Moments by Africa Wanderlust
        </h1>

        <p className="mt-8 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
          We take beyond the ordinary, to places where cultures come alive,
          landscapes leave you breathless, and every moment becomes a story to
          tell.
        </p>

        <a
          href="#plan"
          className="mt-10 inline-flex h-12 items-center justify-center rounded-full bg-white px-8 text-sm font-medium text-[#1a1a1a] shadow-lg shadow-black/10 transition-transform hover:scale-[1.02] sm:text-base"
        >
          Let Us Plan Your Journey
        </a>
      </div>
    </section>
  );
}
