"use client";

import { useState } from "react";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";

const field =
  "h-14 w-full rounded-none border border-[#1a1a1a]/15 bg-white px-5 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/25";

const area =
  "w-full rounded-none border border-[#1a1a1a]/15 bg-white px-5 py-4 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/25";

const lbl =
  "mb-2 block text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/45";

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
        className="mt-14 grid grid-cols-1 gap-12 border border-[#1a1a1a]/10 bg-white p-10 md:grid-cols-5 lg:p-14"
      >
        <div className="md:col-span-2 flex flex-col gap-4">
          <h3 className="font-serif text-3xl tracking-tight text-[#1a1a1a]">
            Support a Student
          </h3>
          <p className="text-base leading-relaxed text-[#1a1a1a]/70">
            Contributions go directly toward selected students in our partner
            programmes across Kenya, Tanzania and Rwanda. Tell us you&apos;d like
            to help and our team will share the ways you can get involved.
          </p>
          <p className="text-sm text-[#1a1a1a]/50">
            100% of support reaches the programme. Operating costs are absorbed
            by The African Wanderlusts.
          </p>
        </div>

        {submitted ? (
          <div className="md:col-span-3 flex flex-col items-start justify-center gap-4 border border-[#1a1a1a]/10 bg-[#f2ece1] p-10">
            <h4 className="font-serif text-2xl tracking-tight text-[#1a1a1a]">
              Thank you.
            </h4>
            <p className="text-base leading-relaxed text-[#1a1a1a]/70">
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
            <div>
              <label className={lbl} htmlFor="supporterName">Name</label>
              <input
                id="supporterName"
                type="text"
                placeholder="Your name"
                required
                className={field}
              />
            </div>

            <div>
              <label className={lbl} htmlFor="supporterContact">Email / WhatsApp</label>
              <input
                id="supporterContact"
                type="text"
                placeholder="How can we reach you?"
                required
                className={field}
              />
            </div>

            <div>
              <label className={lbl} htmlFor="supporterMessage">How Would You Like to Help?</label>
              <textarea
                id="supporterMessage"
                placeholder="A note on how you'd like to be involved (optional)."
                rows={4}
                className={area}
              />
            </div>

            <button
              type="submit"
              className="mt-1 inline-flex h-14 items-center justify-center self-start bg-[#1a1a1a] px-12 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#faf8f4] transition-colors duration-700 hover:bg-[#8c734b]"
            >
              Enquire About Supporting
            </button>
          </form>
        )}
      </Reveal>
    </section>
  );
}
