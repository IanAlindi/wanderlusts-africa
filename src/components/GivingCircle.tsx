"use client";

import { useState } from "react";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";
import { collectFormFields } from "@/lib/collectFormFields";

const field =
  "h-14 w-full rounded-none border border-[#1a1a1a]/15 bg-white px-5 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/25";

const area =
  "w-full rounded-none border border-[#1a1a1a]/15 bg-white px-5 py-4 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/25";

const lbl =
  "mb-2 block text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/45";

export default function GivingCircle() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const fields = collectFormFields(e.currentTarget, []);

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formName: "Giving Circle — Mentoring Enquiry",
          subjectLine: "New mentoring enquiry — The Giving Circle",
          fields,
        }),
      });
      if (!res.ok) throw new Error();
      setSubmitted(true);
    } catch {
      setError(
        "Something went wrong sending your enquiry. Please try again, or email us directly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="giving-circle" className="mx-auto max-w-[1440px] px-8 py-28">
      <SectionIntro
        eyebrow="the giving circle"
        heading="Travel With"
        headingAccent="Purpose"
        body="A quiet member initiative that pairs members with young people finding their footing — offering guidance, encouragement and the occasional open door. Reach out to learn how you can be part of it."
      />

      <Reveal
        delay={0.1}
        className="mt-14 grid grid-cols-1 gap-12 border border-[#1a1a1a]/10 bg-white p-10 md:grid-cols-5 lg:p-14"
      >
        <div className="md:col-span-2 flex flex-col gap-4">
          <h3 className="font-serif text-3xl tracking-tight text-[#1a1a1a]">
            Mentor a Young Person
          </h3>
          <p className="text-base leading-relaxed text-[#1a1a1a]/70">
            Members give what is hardest to buy — time, perspective and honest
            counsel. Mentors are matched with a young person by field and
            interest, and meet on a rhythm that suits them both. Tell us
            you&apos;d like to help and our team will share how it works.
          </p>
          <p className="text-sm text-[#1a1a1a]/50">
            No expertise required beyond your own experience. A few
            conversations a year is enough to matter.
          </p>
        </div>

        {submitted ? (
          <div className="md:col-span-3 flex flex-col items-start justify-center gap-4 border border-[#1a1a1a]/10 bg-[#f2ece1] p-10">
            <h4 className="font-serif text-2xl tracking-tight text-[#1a1a1a]">
              Thank you.
            </h4>
            <p className="text-base leading-relaxed text-[#1a1a1a]/70">
              Your enquiry is in. Our team will be in touch about mentoring
              through the Giving Circle, and how a match is made.
            </p>
          </div>
        ) : (
          <form
            className="md:col-span-3 flex flex-col gap-5"
            onSubmit={handleSubmit}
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
              <label className={lbl} htmlFor="supporterField">Your Field or Background</label>
              <input
                id="supporterField"
                type="text"
                placeholder="e.g. law, medicine, hospitality, the arts"
                className={field}
              />
            </div>

            <div>
              <label className={lbl} htmlFor="supporterMessage">What Could You Offer a Mentee?</label>
              <textarea
                id="supporterMessage"
                placeholder="A note on the guidance you could offer, and how much time you have (optional)."
                rows={4}
                className={area}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 inline-flex h-14 items-center justify-center self-start bg-[#1a1a1a] px-12 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#faf8f4] transition-colors duration-700 hover:bg-[#8c734b] disabled:opacity-50"
            >
              {submitting ? "Sending…" : "Enquire About Mentoring"}
            </button>
            {error && (
              <p className="text-[11px] leading-relaxed text-red-700">{error}</p>
            )}
          </form>
        )}
      </Reveal>
    </section>
  );
}
