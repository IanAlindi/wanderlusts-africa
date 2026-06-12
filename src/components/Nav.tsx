import Image from "next/image";
import { actionNavLinks, mainNavLinks } from "@/data/content";

export default function Nav() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#1a1a1a]/8 bg-[#faf8f4] shadow-sm">
      <div className="mx-auto flex max-w-[1440px] items-center gap-8 px-8 py-2">

        {/* Logo — left */}
        <a href="/" aria-label="The African Wanderlusts — home" className="shrink-0">
          <Image
            src="/images/logo.svg"
            alt="The African Wanderlusts"
            width={90}
            height={90}
            className="h-[90px] w-[90px] object-contain"
          />
        </a>

        {/* Nav links — centre */}
        <nav className="hidden flex-1 lg:flex">
          <ul className="mx-auto flex items-center gap-9 text-sm tracking-wide text-[#1a1a1a]">
            {mainNavLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="opacity-75 transition-opacity hover:opacity-100"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Actions — right */}
        <div className="ml-auto flex shrink-0 items-center gap-5 text-sm text-[#1a1a1a]">
          {actionNavLinks.map((link, i) =>
            i === actionNavLinks.length - 1 ? (
              <a
                key={link.label}
                href={link.href}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1a1a1a] px-5 py-2.5 font-medium text-[#faf8f4] transition-colors hover:bg-[#1a1a1a]/85"
              >
                {link.label}
                <span aria-hidden>→</span>
              </a>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="hidden opacity-75 transition-opacity hover:opacity-100 sm:inline"
              >
                {link.label}
              </a>
            )
          )}
        </div>

      </div>
    </header>
  );
}
