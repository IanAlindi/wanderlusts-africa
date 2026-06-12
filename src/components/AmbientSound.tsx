"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Ambient soundscape synthesized with WebAudio — a warm, slowly breathing
 * drone pad with soft wind. No audio file needed. Starts on the user's
 * first interaction (browser autoplay policy) and can be muted anytime.
 */
export default function AmbientSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const [playing, setPlaying] = useState(false);
  const userMutedRef = useRef(false);

  const build = () => {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // — warm pad: detuned sines breathing on slow LFOs —
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 850;
    padFilter.Q.value = 0.4;
    padFilter.connect(master);

    const freqs = [110, 164.81, 220, 277.18, 329.63]; // A2 E3 A3 C#4 E4
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f * (1 + (Math.random() - 0.5) * 0.003);

      const g = ctx.createGain();
      g.gain.value = 0.028;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.018 + i * 0.012;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.02;
      lfo.connect(lfoDepth);
      lfoDepth.connect(g.gain);

      const pan = ctx.createStereoPanner();
      pan.pan.value = (i / (freqs.length - 1)) * 1.2 - 0.6;

      osc.connect(g);
      g.connect(pan);
      pan.connect(padFilter);
      osc.start();
      lfo.start();
    });

    // — soft wind: looped filtered noise with a slow swell —
    const seconds = 4;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = 320;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.012;

    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.05;
    const windDepth = ctx.createGain();
    windDepth.gain.value = 0.007;
    windLfo.connect(windDepth);
    windDepth.connect(noiseGain.gain);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();
    windLfo.start();

    ctxRef.current = ctx;
    masterRef.current = master;
  };

  const fadeTo = (value: number) => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    master.gain.setTargetAtTime(value, ctx.currentTime, 1.4);
  };

  const start = () => {
    if (!ctxRef.current) build();
    ctxRef.current?.resume();
    fadeTo(0.5);
    setPlaying(true);
  };

  const stop = () => {
    fadeTo(0);
    setPlaying(false);
  };

  // start gently on the first interaction anywhere, unless the user muted
  useEffect(() => {
    const onFirst = () => {
      if (!userMutedRef.current && !ctxRef.current) start();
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
  );
}
