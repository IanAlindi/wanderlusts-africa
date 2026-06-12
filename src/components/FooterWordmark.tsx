"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

export default function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["32%", "0%"]);

  return (
    <div ref={ref} aria-hidden className="relative overflow-hidden">
      <motion.p
        style={reduce ? undefined : { y }}
        className="select-none whitespace-nowrap text-center font-display lowercase leading-[0.9] tracking-tight text-[#1a1a1a]/8"
      >
        <span
          className="block"
          style={{ fontSize: "clamp(80px, 16vw, 260px)", marginBottom: "-3vw" }}
        >
          Wanderlust Africa
        </span>
      </motion.p>
    </div>
  );
}
