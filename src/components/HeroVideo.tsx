"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EASE } from "./motion/Reveal";

export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  return (
    <motion.div
      initial={reduce ? false : { scale: 1.08 }}
      animate={{ scale: 1 }}
      transition={{ duration: 2.4, ease: EASE }}
      className="absolute inset-0 z-0"
    >
      <video
        ref={ref}
        autoPlay
        muted
        loop
        playsInline
        poster="/images/hero-sunset.jpg"
        className="h-full w-full object-cover"
      >
        <source src="/images/hero.webm" type="video/webm" />
      </video>
    </motion.div>
  );
}
