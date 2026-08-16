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
import FooterWordmark from "./FooterWordmark";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-[#1a1a1a]/8 bg-[#f2ece1] text-[#1a1a1a]">
      <div className="mx-auto max-w-[1440px] px-8 pt-20 pb-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-6">
            <a href="/" aria-label="The African Wanderlusts — home">
              <Image
                src="/images/logo.svg"
                alt="The African Wanderlusts"
                width={112}
                height={112}
                className="h-28 w-28 object-contain"
              />
            </a>
            <p className="max-w-[420px] text-sm leading-relaxed text-[#1a1a1a]/65">
              Personalised journeys, thoughtfully designed for travellers
              who want depth, beauty and meaning.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.35em] text-[#8c734b]">
              explore
            </h3>
            {sitemap.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-sm text-[#1a1a1a]/75 transition-colors duration-700 hover:text-[#8c734b]"
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.35em] text-[#8c734b]">
              contact
            </h3>
            <a
              href="mailto:info@theafricanwanderlusts.com"
              className="text-sm text-[#1a1a1a]/75 transition-colors duration-700 hover:text-[#8c734b]"
            >
              info@theafricanwanderlusts.com
            </a>
            <p className="text-sm text-[#1a1a1a]/75">+ 123 456 789 000</p>

            <h3 className="mt-6 mb-2 text-[11px] font-medium uppercase tracking-[0.35em] text-[#8c734b]">
              Socials
            </h3>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                className="text-sm text-[#1a1a1a]/75 transition-colors duration-700 hover:text-[#8c734b]"
              >
                {s.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.35em] text-[#8c734b]">
              policies
            </h3>
            {policies.map((p) => (
              <a
                key={p.label}
                href={p.href}
                className="text-sm text-[#1a1a1a]/75 transition-colors duration-700 hover:text-[#8c734b]"
              >
                {p.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-[#1a1a1a]/12 pt-6 text-xs text-[#1a1a1a]/50 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} The African Wanderlusts. All rights reserved.</p>
          <p>Private journeys across Africa and beyond.</p>
        </div>
      </div>

      <FooterWordmark />
    </footer>
  );
}
