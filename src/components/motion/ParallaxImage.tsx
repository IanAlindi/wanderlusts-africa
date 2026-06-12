"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

type ParallaxImageProps = {
  src: string;
  alt: string;
  sizes: string;
  imgClassName?: string;
};

/**
 * Drop inside a `relative overflow-hidden` frame. The image is oversized
 * by 8% on the vertical axis and drifts slowly as the frame moves
 * through the viewport.
 */
export default function ParallaxImage({
  src,
  alt,
  sizes,
  imgClassName = "",
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <div ref={ref} className="absolute inset-0">
      <motion.div
        style={reduce ? undefined : { y }}
        className="absolute inset-x-0 -inset-y-[8%]"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={`object-cover ${imgClassName}`}
        />
      </motion.div>
    </div>
  );
}
