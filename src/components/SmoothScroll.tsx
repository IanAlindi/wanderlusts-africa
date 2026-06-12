"use client";

import { ReactLenis } from "lenis/react";
import { useEffect, useState } from "react";

export default function SmoothScroll() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  if (!enabled) return null;

  return <ReactLenis root options={{ lerp: 0.09 }} />;
}
