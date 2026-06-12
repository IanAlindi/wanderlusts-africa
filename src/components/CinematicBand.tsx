"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

export default function CinematicBand() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const width = useTransform(scrollYProgress, [0, 0.55], ["64%", "100%"]);
  const height = useTransform(scrollYProgress, [0, 0.55], ["62vh", "100vh"]);
  const radius = useTransform(scrollYProgress, [0, 0.55], [28, 0]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.15, 1]);
  const quoteOpacity = useTransform(scrollYProgress, [0.6, 0.85], [0, 1]);
  const quoteY = useTransform(scrollYProgress, [0.6, 0.85], [36, 0]);

  if (reduce) {
    return (
      <section className="relative h-[480px] w-full overflow-hidden">
        <Image
          src="/images/hero-sunset.jpg"
          alt="African sunset over the savannah"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 mx-auto flex h-full max-w-[900px] items-center justify-center px-8 text-center">
          <p className="font-serif text-2xl italic leading-relaxed tracking-wide text-white sm:text-3xl">
            Where your journey slows down without losing its sense of wonder.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[280vh]">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <motion.div
          style={{ width, height, borderRadius: radius }}
          className="relative overflow-hidden"
        >
          <motion.div style={{ scale: imgScale }} className="absolute inset-0">
            <Image
              src="/images/hero-sunset.jpg"
              alt="African sunset over the savannah"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
          <div className="absolute inset-0 bg-black/25" />

          <motion.div
            style={{ opacity: quoteOpacity, y: quoteY }}
            className="absolute inset-0 z-10 mx-auto flex max-w-[900px] items-center justify-center px-8 text-center"
          >
            <p className="font-serif text-2xl italic leading-relaxed tracking-wide text-white sm:text-3xl lg:text-4xl">
              Where your journey slows down without losing its sense of wonder.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
