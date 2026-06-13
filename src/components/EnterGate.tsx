"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE } from "./motion/Reveal";

export default function EnterGate() {
  const [open, setOpen] = useState(true);
  const reduce = useReducedMotion();

  // lock scroll while the gate is up
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  // The click on "Enter" is a genuine user gesture, so it unlocks audio
  // via AmbientSound's window listener — no extra wiring needed.
  const enter = () => setOpen(false);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          exit={reduce ? { opacity: 0 } : { y: "-100%" }}
          transition={{ duration: 1, ease: EASE }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-8 bg-[#111111] px-8 text-center"
        >
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: EASE }}
            className="text-[11px] font-medium uppercase tracking-[0.45em] text-[#faf8f4]/50"
          >
            Private African Journeys
          </motion.p>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.3, ease: EASE }}
            className="font-display text-4xl tracking-tight text-[#faf8f4] sm:text-6xl"
          >
            The African Wanderlusts
          </motion.p>

          <motion.span
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.3, delay: 0.5, ease: EASE }}
            className="block h-px w-44 origin-center bg-[#faf8f4]/30"
          />

          <motion.button
            onClick={enter}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.75 }}
            className="group mt-2 inline-flex h-13 items-center justify-center border border-[#faf8f4]/60 px-12 text-[11px] font-semibold uppercase tracking-[0.35em] text-[#faf8f4] transition-all duration-700 hover:bg-[#faf8f4] hover:text-[#111111]"
          >
            Enter
          </motion.button>

          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 1 }}
            className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#faf8f4]/40"
          >
            <span aria-hidden>♪</span> Best experienced with sound
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
