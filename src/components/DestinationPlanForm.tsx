"use client";

import { useState } from "react";
import { collectFormFields } from "@/lib/collectFormFields";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const field =
  "h-13 w-full rounded-none border border-[#1a1a1a]/15 bg-white px-4 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/35 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/30";

const lbl =
  "mb-2 block text-[10px] font-medium uppercase tracking-[0.25em] text-[#1a1a1a]/45";

export default function DestinationPlanForm({
  destination,
}: {
  destination: string;
}) {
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
          formName: "Destination Enquiry",
          subjectLine: `New destination enquiry — ${destination}`,
          fields: [{ label: "Destination", value: destination }, ...fields],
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

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-6 border border-[#1a1a1a]/10 bg-white px-10 py-20 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1a1a1a]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#faf8f4"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="font-serif text-2xl tracking-tight text-[#1a1a1a]">
          Your enquiry is in.
        </h3>
        <p className="max-w-sm text-sm leading-relaxed text-[#1a1a1a]/60">
          We&apos;ll come back to you with a private outline for your journey to{" "}
          {destination} within one business day.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 border border-[#1a1a1a]/10 bg-white p-8 lg:p-10"
    >
      <div>
        <p className={lbl}>Destination</p>
        <div className="flex h-13 w-full items-center border border-[#1a1a1a]/10 bg-[#f2ece1] px-4 text-[15px] font-medium text-[#1a1a1a]">
          {destination}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className={lbl} htmlFor="dp-first">First Name</label>
          <input id="dp-first" type="text" required placeholder="Your first name" className={field} />
        </div>
        <div>
          <label className={lbl} htmlFor="dp-last">Last Name</label>
          <input id="dp-last" type="text" required placeholder="Your last name" className={field} />
        </div>
      </div>

      <div>
        <label className={lbl} htmlFor="dp-contact">Email / WhatsApp</label>
        <input id="dp-contact" type="text" required placeholder="How can we reach you?" className={field} />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className={lbl} htmlFor="dp-month">Preferred Travel Month</label>
          <select id="dp-month" defaultValue="" className={`${field} appearance-none`}>
            <option value="" disabled className="text-black">Select month</option>
            {months.map((m) => (
              <option key={m} value={m} className="text-black">{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={lbl} htmlFor="dp-travellers">Number of Travellers</label>
          <input id="dp-travellers" type="number" min={1} required placeholder="e.g. 2" className={field} />
        </div>
      </div>

      <div>
        <label className={lbl} htmlFor="dp-message">Anything we should know?</label>
        <textarea
          id="dp-message"
          rows={4}
          placeholder={`Tell us what you'd love from your time in ${destination}.`}
          className="w-full rounded-none border border-[#1a1a1a]/15 bg-white px-4 py-3 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/35 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/30"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 inline-flex h-14 w-full items-center justify-center bg-[#1a1a1a] text-[11px] font-semibold uppercase tracking-[0.3em] text-[#faf8f4] transition-colors duration-700 hover:bg-[#8c734b] disabled:opacity-50"
      >
        {submitting ? "Sending…" : "Request This Journey"}
      </button>
      {error && (
        <p className="text-center text-[11px] leading-relaxed text-red-700">
          {error}
        </p>
      )}
      <p className="text-center text-[11px] leading-relaxed text-[#1a1a1a]/40">
        No obligation. We respond within one business day.
      </p>
    </form>
  );
}
