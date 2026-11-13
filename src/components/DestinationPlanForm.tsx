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

const optional = "text-[11px] text-[#1a1a1a]/35";

export default function DestinationPlanForm({
  destination,
  travelYears,
}: {
  destination: string;
  /** Years offered in the travel-year select, worked out by the page. */
  travelYears: number[];
}) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [children, setChildren] = useState(0);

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
          <input id="dp-first" type="text" required autoComplete="given-name" placeholder="Your first name" className={field} />
        </div>
        <div>
          <label className={lbl} htmlFor="dp-last">Last Name</label>
          <input id="dp-last" type="text" required autoComplete="family-name" placeholder="Your last name" className={field} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className={lbl} htmlFor="dp-email">Email Address</label>
          <input id="dp-email" type="email" required autoComplete="email" placeholder="name@example.com" className={field} />
        </div>
        <div>
          {/* The hint sits outside the label: label text becomes the field name in the enquiry email. */}
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <label className={lbl.replace("mb-2 ", "")} htmlFor="dp-phone">WhatsApp / Telephone</label>
            <span className={optional}>Optional</span>
          </div>
          <input id="dp-phone" type="tel" autoComplete="tel" placeholder="+1 234 567 8900" className={field} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className={lbl} htmlFor="dp-month">Preferred Travel Month</label>
          <select id="dp-month" defaultValue="" className={`${field} appearance-none`}>
            <option value="" disabled className="text-black">Select month</option>
            {months.map((m) => (
              <option key={m} value={m} className="text-black">{m}</option>
            ))}
            <option value="Flexible" className="text-black">Flexible</option>
          </select>
        </div>
        <div>
          <label className={lbl} htmlFor="dp-year">Year</label>
          <select id="dp-year" defaultValue="" className={`${field} appearance-none`}>
            <option value="" disabled className="text-black">Select year</option>
            {travelYears.map((y) => (
              <option key={y} value={String(y)} className="text-black">{y}</option>
            ))}
            <option value="Flexible" className="text-black">Flexible</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className={lbl} htmlFor="dp-adults">Adults</label>
          <input id="dp-adults" type="number" min={1} max={50} required placeholder="e.g. 2" className={field} />
        </div>
        <div>
          <label className={lbl} htmlFor="dp-children">Children (under 18)</label>
          <input
            id="dp-children"
            type="number"
            min={0}
            max={20}
            placeholder="0"
            onChange={(e) => setChildren(Number(e.currentTarget.value) || 0)}
            className={field}
          />
        </div>
      </div>

      {children > 0 && (
        <div>
          <label className={lbl} htmlFor="dp-children-ages">Children&apos;s Ages</label>
          <input
            id="dp-children-ages"
            type="text"
            required
            placeholder="e.g. 8 and 12"
            className={field}
          />
          <p className="mt-2 text-[12px] leading-relaxed text-[#1a1a1a]/45">
            Some safari camps have minimum ages, so this helps us choose the right places.
          </p>
        </div>
      )}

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
        <p role="alert" className="text-center text-[12px] leading-relaxed text-[#9b3b2f]">
          {error}
        </p>
      )}
      <p className="text-center text-[11px] leading-relaxed text-[#1a1a1a]/40">
        No obligation. Within one business day we&apos;ll send you a private proposal.
        If you&apos;d like to go ahead, a deposit (usually 30%) secures your journey.
      </p>
    </form>
  );
}
