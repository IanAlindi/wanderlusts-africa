"use client";

import { useState } from "react";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";

const inputClass =
  "h-[55px] rounded-[38px] border border-black/20 bg-white/70 px-6 text-base text-[#202020] placeholder-[#6c6c6c] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10";

export default function GivingCircle() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section id="giving-circle" className="mx-auto max-w-[1440px] px-8 py-28">
      <SectionIntro
        eyebrow="the giving circle"
        heading="Travel With"
        headingAccent="Purpose"
        body="A quiet member initiative that supports African students through school fees, exam costs, books and university transition support. Reach out to learn how you can be part of it."
      />

      <Reveal
        delay={0.1}
        className="mt-14 grid grid-cols-1 gap-12 rounded-2xl border border-black/10 bg-white/60 p-10 backdrop-blur-sm md:grid-cols-5"
      >
        <div className="md:col-span-2 flex flex-col gap-4">
          <h3 className="font-serif text-3xl text-black">Support a Student</h3>
          <p className="text-base leading-relaxed text-[#202020]">
            Contributions go directly toward selected students in our partner
            programmes across Kenya, Tanzania and Rwanda. Tell us you&apos;d like
            to help and our team will share the ways you can get involved.
          </p>
          <p className="text-sm text-[#6c6c6c]">
            100% of support reaches the programme. Operating costs are absorbed
            by The African Wanderlusts.
          </p>
        </div>

        {submitted ? (
          <div className="md:col-span-3 flex flex-col items-start justify-center gap-4 rounded-2xl border border-black/10 bg-white/70 p-10">
            <h4 className="font-serif text-2xl text-black">Thank you.</h4>
            <p className="text-base leading-relaxed text-[#202020]">
              Your enquiry is in. Our team will be in touch with the ways you can
              support a student through the Giving Circle.
            </p>
          </div>
        ) : (
          <form
            className="md:col-span-3 flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
          >
            <label className="sr-only" htmlFor="supporterName">Name</label>
            <input
              id="supporterName"
              type="text"
              placeholder="Name"
              required
              className={inputClass}
            />

            <label className="sr-only" htmlFor="supporterContact">Email / WhatsApp</label>
            <input
              id="supporterContact"
              type="text"
              placeholder="Email / WhatsApp"
              required
              className={inputClass}
            />

            <label className="sr-only" htmlFor="supporterMessage">How would you like to help?</label>
            <textarea
              id="supporterMessage"
              placeholder="How would you like to help? (optional)"
              rows={3}
              className="rounded-2xl border border-black/20 bg-white/70 px-6 py-3 text-base text-[#202020] placeholder-[#6c6c6c] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center rounded-full bg-black px-10 text-base font-semibold text-white transition-colors hover:bg-black/85"
              >
                Enquire About Supporting
              </button>
            </div>
          </form>
        )}
      </Reveal>
    </section>
  );
}
