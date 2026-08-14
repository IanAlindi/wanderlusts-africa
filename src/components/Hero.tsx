"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import HeroVideo from "./HeroVideo";
import { EASE } from "./motion/Reveal";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.18, delayChildren: 0.4 } },
};

const item = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, ease: EASE },
  },
};

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);

  return (
    <section
      ref={ref}
      className="relative h-[100svh] min-h-[680px] w-full overflow-hidden text-white"
    >
      <motion.div
        style={reduce ? undefined : { scale: videoScale }}
        className="absolute inset-0 z-0"
      >
        <HeroVideo />
      </motion.div>
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/40 via-black/15 to-black/45" />

      <motion.div
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
        variants={reduce ? undefined : container}
        initial={reduce ? false : "hidden"}
        animate="visible"
        className="relative z-20 mx-auto flex h-full max-w-[1100px] flex-col items-center justify-center px-8 text-center"
      >
        <motion.p
          variants={item}
          className="mb-7 text-[11px] font-medium uppercase tracking-[0.45em] text-white/80"
        >
          Personalised Journeys
        </motion.p>

        <motion.h1
          variants={item}
          className="font-display text-5xl leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl"
        >
          Unforgettable Travel Moments by The African Wanderlusts
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-8 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg"
        >
          We take you beyond the ordinary, to places where cultures come alive,
          landscapes leave you breathless, and every moment becomes a story to
          tell.
        </motion.p>

        <motion.a
          variants={item}
          href="/book"
          className="mt-12 inline-flex h-13 items-center justify-center border border-white/70 px-10 text-[11px] font-semibold uppercase tracking-[0.3em] text-white transition-all duration-700 hover:bg-white hover:text-[#1a1a1a]"
        >
          Let Us Plan Your Journey
        </motion.a>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1.2 }}
        className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-3"
      >
        <span className="text-[10px] uppercase tracking-[0.35em] text-white/70">
          Scroll
        </span>
        <motion.span
          animate={reduce ? undefined : { scaleY: [1, 0.4, 1] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          className="block h-10 w-px origin-top bg-white/60"
        />
      </motion.div>
    </section>
  );
}
