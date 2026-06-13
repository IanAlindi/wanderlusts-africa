"use client";

import { useEffect, useRef, useState } from "react";

const TARGET_VOLUME = 0.6;
const SRC = "/audio-ambient.mp3";

/**
 * Ambient soundscape — loops a flute track quietly in the background.
 * Tries to start on the user's first interaction (browser autoplay policy)
 * and keeps retrying on subsequent interactions until it succeeds, unless
 * the user has explicitly muted. A toggle sits bottom-right.
 */
export default function AmbientSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const userMutedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(false);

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
      audio.volume = Math.max(0, Math.min(1, audio.volume + diff * 0.05));
      fadeRef.current = requestAnimationFrame(step);
    };
    step();
  };

  const start = async () => {
    const audio = audioRef.current;
    if (!audio || userMutedRef.current) return;
    try {
      audio.volume = 0;
      await audio.play();
      setPlaying(true);
      setHint(false);
      fadeTo(TARGET_VOLUME);
    } catch {
      // blocked — leave it; the next interaction will try again
    }
  };

  const stop = () => {
    const audio = audioRef.current;
    if (!audio) return;
    fadeTo(0, () => audio.pause());
    setPlaying(false);
  };

  // Try to autoplay immediately, then keep trying on the first interaction
  // of any kind until it actually starts (browsers block audio until then).
  useEffect(() => {
    // best-effort immediate autoplay (works for trusted/returning visitors)
    start();

    const events = [
      "pointerdown",
      "click",
      "keydown",
      "touchstart",
      "scroll",
      "wheel",
      "mousemove",
    ] as const;

    const onInteract = (e: Event) => {
      const target = e.target as HTMLElement | null;
      // ignore clicks on the toggle itself — it manages its own state
      if (target?.closest("[data-sound-toggle]")) return;
      const audio = audioRef.current;
      if (audio && !audio.paused) return;
      start();
    };

    events.forEach((ev) =>
      window.addEventListener(ev, onInteract, { passive: true })
    );

    // show a gentle one-time hint shortly after load
    const t = setTimeout(() => {
      if (audioRef.current?.paused) setHint(true);
    }, 1400);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onInteract));
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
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

      <div className="fixed bottom-6 right-6 z-[70] flex items-center gap-3">
        {hint && !playing && (
          <span className="animate-pulse select-none whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.25em] text-[#1a1a1a]/60">
            ♪ click anywhere for sound
          </span>
        )}
        <button
          data-sound-toggle
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? "Mute ambient sound" : "Play ambient sound"}
          title={playing ? "Mute ambient sound" : "Play ambient sound"}
          className={`flex size-11 items-center justify-center gap-[3px] rounded-full border backdrop-blur-sm transition-all duration-500 hover:scale-110 ${
            playing
              ? "border-[#1a1a1a]/20 bg-white/70"
              : "border-[#1a1a1a]/30 bg-white/80"
          }`}
        >
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`w-[2px] rounded-full bg-[#1a1a1a] ${
                playing ? "eq-bar" : "h-[5px]"
              }`}
              style={
                playing
                  ? { animationDelay: `${i * 0.18}s`, height: "14px" }
                  : undefined
              }
            />
          ))}
        </button>
      </div>
    </>
  );
}
