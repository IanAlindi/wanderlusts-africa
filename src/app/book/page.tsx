import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import BookingForm from "@/components/BookingForm";
import Reveal from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "Book a Private Journey — The African Wanderlusts",
  description:
    "Apply for a private African journey. Share your travel wishlist and our team will design a bespoke itinerary around your dates, interests and group.",
};

const steps = [
  {
    n: "01",
    title: "You Apply",
    body: "Share your travel wishlist — destinations, dates, group size, and anything specific. There is no right or wrong at this stage.",
  },
  {
    n: "02",
    title: "We Design",
    body: "Our team reviews your details within 24 hours and builds a first draft of your private itinerary — accommodation, transport, guides, everything.",
  },
  {
    n: "03",
    title: "We Refine Together",
    body: "You tell us what works and what doesn't. We adjust until the journey is exactly right, then we confirm your bookings.",
  },
  {
    n: "04",
    title: "You Travel",
    body: "You arrive. We take care of everything else. Our team is available throughout your journey.",
  },
];

const trustBadges = [
  "Response within 24 hours",
  "No booking fee",
  "100% bespoke",
  "Details kept private",
];

export default function BookPage() {
  return (
    <main className="bg-[#faf8f4]">
      <Nav />

      {/* Hero */}
      <section className="bg-[#111111] px-8 py-24 text-[#faf8f4]">
        <div className="mx-auto max-w-[1440px]">
          <Reveal>
          <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.45em] text-[#c5a572]">
            Private Journey Applications
          </p>
          <h1 className="max-w-2xl font-serif text-5xl leading-tight tracking-tight lg:text-6xl xl:text-[70px]">
            Tell Us What You&apos;re
            <br />
            <span className="italic text-[#faf8f4]/40">Looking For</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-[#faf8f4]/55">
            Share your travel wishlist. Our team will design a private itinerary
            built entirely around you — your pace, your interests, your people.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            {trustBadges.map((t) => (
              <span
                key={t}
                className="rounded-full border border-[#faf8f4]/18 px-4 py-1.5 text-[13px] text-[#faf8f4]/60"
              >
                {t}
              </span>
            ))}
          </div>
          </Reveal>
        </div>
      </section>

      {/* Main content */}
      <section className="mx-auto max-w-[1440px] px-8 py-20 pb-28">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[360px_1fr] xl:grid-cols-[400px_1fr]">

          {/* Left — process sidebar */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-serif text-2xl tracking-tight text-[#1a1a1a]">
              What happens next
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#1a1a1a]/50">
              Our process is simple, unhurried, and designed around you.
            </p>

            <ol className="mt-10 flex flex-col gap-8">
              {steps.map((s) => (
                <li key={s.n} className="flex gap-5">
                  <span className="mt-0.5 w-7 shrink-0 font-serif text-lg leading-none text-[#1a1a1a]/18">
                    {s.n}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <p className="text-sm font-semibold text-[#1a1a1a]">
                      {s.title}
                    </p>
                    <p className="text-sm leading-relaxed text-[#1a1a1a]/50">
                      {s.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="my-10 border-t border-[#1a1a1a]/10" />

            <div className="flex flex-col gap-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#1a1a1a]/38">
                Prefer to reach us directly?
              </p>
              <a
                href="mailto:info@theafricanwanderlusts.com"
                className="text-sm text-[#1a1a1a] underline underline-offset-4 decoration-[#1a1a1a]/30 hover:decoration-[#1a1a1a]"
              >
                info@theafricanwanderlusts.com
              </a>
              <p className="text-sm text-[#1a1a1a]/50">+123 456 789 000</p>
            </div>

            <div className="my-10 border-t border-[#1a1a1a]/10" />

            <p className="text-[13px] leading-relaxed text-[#1a1a1a]/40">
              Every itinerary we build is private to you. We don&apos;t share
              client details, repeat itineraries, or disclose who we work with.
            </p>
          </aside>

          {/* Right — form */}
          <Reveal delay={0.15}>
            <BookingForm />
          </Reveal>
        </div>
      </section>

      <Footer />
    </main>
  );
}
