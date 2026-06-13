"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";
import Reveal from "./motion/Reveal";

const FleetScene = dynamic(() => import("./FleetScene"), { ssr: false });

const specs = [
  { label: "Configuration", value: "4×4 all-terrain" },
  { label: "Viewing", value: "Open-roof decks" },
  { label: "Range", value: "Long-range tanks" },
];

export default function Fleet() {
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progress.current = v;
  });

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#f2ece1]"
      style={{ height: "220vh" }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* 3D vehicle */}
        <div className="absolute inset-0">
          <FleetScene progress={progress} />
        </div>

        {/* overlay text */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-8 py-20">
          <Reveal>
            <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
              The Fleet
            </p>
            <h2 className="mt-6 max-w-2xl font-serif text-[42px] leading-[1.05] tracking-tight text-[#1a1a1a] sm:text-5xl lg:text-[60px]">
              Built for the terrain,
              <br />
              <span className="italic text-[#1a1a1a]/40">finished for you</span>
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 gap-8 border-t border-[#1a1a1a]/15 pt-8 sm:grid-cols-3">
            {specs.map((s) => (
              <div key={s.label} className="flex flex-col gap-1.5">
                <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#1a1a1a]/40">
                  {s.label}
                </span>
                <span className="font-serif text-2xl tracking-tight text-[#1a1a1a]">
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
