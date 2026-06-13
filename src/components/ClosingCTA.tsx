"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { EASE } from "./motion/Reveal";

export default function ClosingCTA() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);

  return (
    <section
      ref={ref}
      id="plan"
      className="relative flex h-[92vh] w-full items-center justify-center overflow-hidden text-white"
    >
      <motion.div
        style={reduce ? undefined : { y }}
        className="absolute inset-x-0 -inset-y-[14%]"
      >
        <Image
          src="/images/form-bg-camps-bay.jpg"
          alt="Panoramic dusk over the South African coast"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/60" />

      <div className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-8 text-center">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 0.9, ease: EASE }}
          className="mb-7 text-[11px] font-medium uppercase tracking-[0.45em] text-white/80"
        >
          Let&apos;s Plan Your Journey
        </motion.p>

        <motion.h2
          initial={reduce ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 1, delay: 0.1, ease: EASE }}
          className="font-display text-4xl leading-[1.08] tracking-tight sm:text-6xl lg:text-[72px]"
        >
          Tell us where Africa
          <br />
          <span className="italic text-white/60">should take you</span>
        </motion.h2>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
          className="mt-8 max-w-xl text-base leading-relaxed text-white/85"
        >
          Share a few details about your trip and our team will design a private
          itinerary around your dates, travel style and interests. We respond
          within one business day.
        </motion.p>

        <motion.a
          href="/book"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
          className="mt-12 inline-flex h-14 items-center justify-center border border-white/70 px-12 text-[11px] font-semibold uppercase tracking-[0.3em] text-white transition-all duration-700 hover:bg-white hover:text-[#1a1a1a]"
        >
          Begin Your Journey
        </motion.a>
      </div>
    </section>
  );
}
