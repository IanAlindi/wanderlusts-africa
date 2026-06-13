"use client";

import { useEffect, useRef, useState } from "react";

const TARGET_VOLUME = 0.55;
const SRC = "/audio-ambient.mp3";

/**
 * Ambient soundscape — loops a flute track quietly in the background.
 * Starts on the user's first interaction (browser autoplay policy) and
 * fades gently. A mute toggle sits bottom-right.
 */
export default function AmbientSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const userMutedRef = useRef(false);

  const fadeTo = (target: number, onDone?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeRef.current) cancelAnimationFrame(fadeRef.current);

    const step = () => {
      const diff = target - audio.volume;
      if (Math.abs(diff) < 0.01) {
        audio.volume = target;
        onDone?.();
        return;
      }
      audio.volume = Math.max(0, Math.min(1, audio.volume + diff * 0.04));
      fadeRef.current = requestAnimationFrame(step);
    };
    step();
  };

  const start = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        setPlaying(true);
        fadeTo(TARGET_VOLUME);
      })
      .catch(() => {});
  };

  const stop = () => {
    const audio = audioRef.current;
    if (!audio) return;
    fadeTo(0, () => {
      audio.pause();
      setPlaying(false);
    });
    setPlaying(false);
  };

  // start gently on the first interaction anywhere, unless the user muted
  useEffect(() => {
    const onFirst = () => {
      if (!userMutedRef.current) start();
    };
    window.addEventListener("pointerdown", onFirst, { once: true });
    return () => window.removeEventListener("pointerdown", onFirst);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    if (playing) {
      userMutedRef.current = true;
      stop();
    } else {
      userMutedRef.current = false;
      start();
    }
  };

  return (
    <>
      <audio ref={audioRef} src={SRC} loop preload="auto" />
      <button
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Mute ambient sound" : "Play ambient sound"}
        title={playing ? "Mute ambient sound" : "Play ambient sound"}
        className="fixed bottom-6 right-6 z-[70] flex size-11 items-center justify-center gap-[3px] rounded-full border border-white/70 bg-transparent mix-blend-difference transition-transform duration-500 hover:scale-110"
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-[2px] rounded-full bg-white ${playing ? "eq-bar" : "h-[5px]"}`}
            style={
              playing
                ? { animationDelay: `${i * 0.18}s`, height: "14px" }
                : undefined
            }
          />
        ))}
      </button>
    </>
  );
}
