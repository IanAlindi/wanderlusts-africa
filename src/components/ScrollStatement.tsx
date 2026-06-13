"use client";

import { useRef } from "react";
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

const STATEMENT =
  "Private African journeys, thoughtfully designed for travellers who want depth, beauty and meaning.";

const words = STATEMENT.split(" ");

function Word({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}&nbsp;
    </motion.span>
  );
}

export default function ScrollStatement() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  if (reduce) {
    return (
      <section id="about" className="mx-auto max-w-[1100px] px-8 py-32 text-center">
        <p className="mb-10 text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
          The African Wanderlusts
        </p>
        <p className="font-serif text-3xl leading-snug tracking-tight text-[#1a1a1a] sm:text-4xl lg:text-[44px]">
          {STATEMENT}
        </p>
      </section>
    );
  }

  return (
    <section id="about" ref={ref} className="relative h-[260vh]">
      <div className="sticky top-0 flex h-screen items-center justify-center">
        <div className="mx-auto max-w-[1000px] px-8 text-center">
          <p className="mb-10 text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
            The African Wanderlusts
          </p>
          <p className="font-serif text-3xl leading-snug tracking-tight text-[#1a1a1a] sm:text-4xl lg:text-5xl">
            {words.map((word, i) => {
              const start = (i / words.length) * 0.75;
              return (
                <Word
                  key={i}
                  word={word}
                  progress={scrollYProgress}
                  range={[start, start + 0.18]}
                />
              );
            })}
          </p>
        </div>
      </div>
    </section>
  );
}
