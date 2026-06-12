"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { destinations } from "@/data/content";

const names = destinations.map((d) => d.title.split(",")[0].split(" — ")[0]);

export default function KineticStrip() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["6%", "-18%"]);

  return (
    <section
      ref={ref}
      aria-hidden
      className="overflow-hidden border-y border-[#1a1a1a]/8 py-10"
    >
      <motion.p
        style={reduce ? undefined : { x }}
        className="select-none whitespace-nowrap text-[7vw] font-semibold lowercase leading-none tracking-tight text-[#1a1a1a]/10"
      >
        {[...names, ...names].map((n, i) => (
          <span key={i}>
            {n}
            <span className="mx-6 align-middle font-script text-[3.4vw] text-[#a4633a]/50">
              ✳
            </span>
          </span>
        ))}
      </motion.p>
    </section>
  );
}
