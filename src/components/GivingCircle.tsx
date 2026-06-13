"use client";

import { useState } from "react";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";

const amounts = ["$100", "$250", "$500", "$1,000", "Other"];

const inputClass =
  "h-[55px] rounded-[38px] border border-black/20 bg-white/70 px-6 text-base text-[#202020] placeholder-[#6c6c6c] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10";

export default function GivingCircle() {
  const [selected, setSelected] = useState<string>("$250");

  return (
    <section
      id="giving-circle"
      className="mx-auto max-w-[1440px] px-8 py-28"
    >
      <SectionIntro
        eyebrow="the giving circle"
        heading="Travel With"
        headingAccent="Purpose"
        body="A quiet member initiative that supports African students through school fees, exam costs, books and university transition support. Every contribution is acknowledged and accounted for."
      />

      <Reveal delay={0.1} className="mt-14 grid grid-cols-1 gap-12 rounded-2xl border border-black/10 bg-white/60 p-10 backdrop-blur-sm md:grid-cols-5">
        <div className="md:col-span-2 flex flex-col gap-4">
          <h3 className="font-serif text-3xl text-black">
            Support a Student
          </h3>
          <p className="text-base leading-relaxed text-[#202020]">
            Contributions go directly toward selected students in our partner
            programmes across Kenya, Tanzania and Rwanda. Members receive an
            annual letter with the outcomes of the journeys they helped fund.
          </p>
          <p className="text-sm text-[#6c6c6c]">
            100% of donations reach the programme. Operating costs are absorbed
            by The African Wanderlusts.
          </p>
        </div>

        <form
          className="md:col-span-3 flex flex-col gap-5"
          onSubmit={(e) => e.preventDefault()}
        >
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-sm font-medium text-[#202020]">
              Donation amount
            </legend>
            <div className="flex flex-wrap gap-3">
              {amounts.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setSelected(a)}
                  className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
                    selected === a
                      ? "border-black bg-black text-white"
                      : "border-black/20 bg-white/60 text-[#202020] hover:border-black/40"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="sr-only" htmlFor="donorName">Donor name</label>
          <input
            id="donorName"
            type="text"
            placeholder="Donor name"
            required
            className={inputClass}
          />

          <label className="sr-only" htmlFor="donorContact">Email / WhatsApp</label>
          <input
            id="donorContact"
            type="text"
            placeholder="Email / WhatsApp"
            required
            className={inputClass}
          />

          <label className="sr-only" htmlFor="donorMessage">Optional message</label>
          <textarea
            id="donorMessage"
            placeholder="Optional message"
            rows={3}
            className="rounded-2xl border border-black/20 bg-white/70 px-6 py-3 text-base text-[#202020] placeholder-[#6c6c6c] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center rounded-full bg-black px-10 text-base font-semibold text-white transition-colors hover:bg-black/85"
            >
              Support a Student
            </button>
          </div>
        </form>
      </Reveal>
    </section>
  );
}
