"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Reveal from "./motion/Reveal";

export default function ImageBand() {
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
      className="relative h-[420px] w-full overflow-hidden sm:h-[540px]"
    >
      <motion.div
        style={reduce ? undefined : { y }}
        className="absolute inset-x-0 -inset-y-[14%]"
      >
        <Image
          src="/images/hero-sunset.jpg"
          alt="African sunset over the savannah"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-black/30" />

      <div className="relative z-10 mx-auto flex h-full max-w-[900px] items-center justify-center px-8 text-center">
        <Reveal>
          <p className="font-serif text-2xl italic leading-relaxed tracking-wide text-white sm:text-3xl lg:text-4xl">
            Where your journey slows down without losing its sense of wonder.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
