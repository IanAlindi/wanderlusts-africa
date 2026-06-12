const sitemap = [
  { label: "Destinations", href: "/#destinations" },
  { label: "Experiences", href: "/#experiences" },
  { label: "The Craft House", href: "/craft-house" },
  { label: "Members", href: "/members" },
  { label: "Book a Trip", href: "/book" },
];

const policies = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cancellation Policy", href: "/cancellation" },
];

const socials = [
  { label: "Instagram", href: "#" },
  { label: "Tiktok", href: "#" },
  { label: "LinkedIn", href: "#" },
];

import Image from "next/image";

export default function Footer() {
  return (
    <footer className="mt-12 bg-[#111111] text-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] px-8 pt-20 pb-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-6">
            <a href="/" aria-label="Wanderlust Africa — home">
              <Image
                src="/images/logo.svg"
                alt="Wanderlust Africa"
                width={112}
                height={112}
                className="h-28 w-28 object-contain"
              />
            </a>
            <p className="max-w-[420px] text-sm leading-relaxed text-[#faf8f4]/70">
              Private African journeys, thoughtfully designed for travellers
              who want depth, beauty and meaning.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="mb-1 font-serif text-sm italic text-[#faf8f4]/55">
              Explore
            </h3>
            {sitemap.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-sm text-[#faf8f4]/85 transition-colors hover:text-[#faf8f4]"
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="mb-1 font-serif text-sm italic text-[#faf8f4]/55">
              Contact
            </h3>
            <a
              href="mailto:hello@wanderlustafrica.com"
              className="text-sm text-[#faf8f4]/85 transition-colors hover:text-[#faf8f4]"
            >
              hello@wanderlustafrica.com
            </a>
            <p className="text-sm text-[#faf8f4]/85">+ 123 456 789 000</p>

            <h3 className="mt-5 mb-1 font-serif text-sm italic text-[#faf8f4]/55">
              Socials
            </h3>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                className="text-sm text-[#faf8f4]/85 transition-colors hover:text-[#faf8f4]"
              >
                {s.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="mb-1 font-serif text-sm italic text-[#faf8f4]/55">
              Policies
            </h3>
            {policies.map((p) => (
              <a
                key={p.label}
                href={p.href}
                className="text-sm text-[#faf8f4]/85 transition-colors hover:text-[#faf8f4]"
              >
                {p.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-[#faf8f4]/15 pt-6 text-xs text-[#faf8f4]/55 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} Wanderlust Africa. All rights reserved.</p>
          <p>Private journeys across Africa and beyond.</p>
        </div>
      </div>

      <div aria-hidden className="relative overflow-hidden">
        <p
          className="select-none whitespace-nowrap text-center font-display leading-[0.9] tracking-tight text-[#faf8f4]"
          style={{ fontSize: "clamp(80px, 16vw, 260px)", marginBottom: "-3vw" }}
        >
          Wanderlust Africa
        </p>
      </div>
    </footer>
  );
}
