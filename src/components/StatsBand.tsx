"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

type Stat = { to: number; suffix: string; label: string };

const stats: Stat[] = [
  { to: 30, suffix: "+", label: "Destinations worldwide" },
  { to: 24, suffix: "/7", label: "Concierge support" },
  { to: 100, suffix: "%", label: "Privately tailored" },
  { to: 1, suffix: "-day", label: "Response time" },
];

function CountUp({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setVal(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 1700;
    const tick = (t: number) => {
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * to));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduce]);

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

export default function StatsBand() {
  return (
    <section className="bg-[#111111] py-24 text-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] px-8">
        <p className="mb-16 text-center text-[11px] font-medium uppercase tracking-[0.4em] text-[#c5a572]">
          The Measure of a Private Journey
        </p>
        <div className="grid grid-cols-2 gap-x-8 gap-y-14 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center text-center">
              <p className="font-display text-5xl tracking-tight sm:text-6xl lg:text-7xl">
                <CountUp to={s.to} suffix={s.suffix} />
              </p>
              <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.25em] text-[#faf8f4]/55">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
