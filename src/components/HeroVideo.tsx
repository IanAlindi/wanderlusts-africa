"use client";

import { useEffect, useRef } from "react";

export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      poster="/images/hero-sunset.jpg"
      className="absolute inset-0 z-0 h-full w-full object-cover"
    >
      <source src="/images/hero.webm" type="video/webm" />
    </video>
  );
}
