"use client";

import Image from "next/image";
import { useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { actionNavLinks, mainNavLinks } from "@/data/content";
import { EASE } from "./motion/Reveal";

export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(latest > previous && latest > 160);
    setScrolled(latest > 24);
  });

  return (
    <motion.header
      animate={reduce ? undefined : { y: hidden ? "-100%" : "0%" }}
      transition={{ duration: 0.6, ease: EASE }}
      className={`sticky top-0 z-30 w-full border-b transition-colors duration-500 ${
        scrolled
          ? "border-[#1a1a1a]/8 bg-[#faf8f4]/85 shadow-sm backdrop-blur-md"
          : "border-transparent bg-[#faf8f4]"
      }`}
    >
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
                  className="link-draw opacity-75 transition-opacity duration-500 hover:opacity-100"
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
                className="inline-flex items-center gap-2 border border-[#1a1a1a]/80 px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#1a1a1a] transition-colors duration-700 hover:bg-[#1a1a1a] hover:text-[#faf8f4]"
              >
                {link.label}
                <span aria-hidden>→</span>
              </a>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="link-draw hidden opacity-75 transition-opacity duration-500 hover:opacity-100 sm:inline"
              >
                {link.label}
              </a>
            )
          )}
        </div>

      </div>
    </motion.header>
  );
}
