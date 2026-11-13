"use client";

import { useState } from "react";
import { collectFormFields } from "@/lib/collectFormFields";

const titles = ["Mr", "Mrs", "Ms", "Mx", "Dr", "Prof", "Other"];

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const years = ["2026", "2027", "2028"];

const durations = [
  "5 – 7 nights",
  "8 – 12 nights",
  "13 – 18 nights",
  "19 – 24 nights",
  "25+ nights",
];

const budgetRanges = [
  "$25,000 – $50,000",
  "$50,000 – $100,000",
  "$100,000 – $250,000",
  "$250,000+",
  "Prefer to discuss in person",
];

const aviationOptions = [
  "Arrange private aviation",
  "Private transfers only",
  "Not required",
  "Discuss with my planner",
];

const contactMethods = ["Email", "Telephone", "WhatsApp"];

const experienceOptions = [
  "Wildlife Safaris",
  "Beach Escapes",
  "Cultural Journeys",
  "Private Tours",
  "Food & Wine",
  "Desert Expeditions",
];

const hearAboutOptions = [
  "Private referral",
  "Travel advisor or concierge",
  "Returning client",
  "Press or editorial",
  "Social media",
  "Other",
];

const field =
  "h-14 w-full rounded-none border border-[#1a1a1a]/15 bg-white px-5 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/25";

const area =
  "w-full rounded-none border border-[#1a1a1a]/15 bg-white px-5 py-4 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/25";

const lbl =
  "mb-2 block text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/45";

function SectionCard({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-[#1a1a1a]/10 bg-white p-8 lg:p-12">
      <div className="mb-9 flex items-center gap-5 border-b border-[#1a1a1a]/8 pb-6">
        <span className="font-serif text-4xl leading-none text-[#8c734b]/35">
          {n}
        </span>
        <span className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#1a1a1a]">
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

export default function BookingForm() {
  const [experiences, setExperiences] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (v: string) =>
    setExperiences((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const fields = collectFormFields(e.currentTarget, [
      { label: "Experience Types", value: experiences.join(", ") },
    ]);

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formName: "Booking Enquiry",
          subjectLine: "New booking enquiry — The African Wanderlusts",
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

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-8 border border-[#1a1a1a]/10 bg-white px-12 py-28 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#8c734b]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#faf8f4"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-6"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <div className="flex max-w-sm flex-col gap-3">
          <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a]">
            Your enquiry is received.
          </h2>
          <p className="text-base leading-relaxed text-[#1a1a1a]/55">
            A senior planner will personally review your details and respond
            with a private itinerary outline within one business day — by your
            preferred means of contact.
          </p>
        </div>
        <a
          href="/"
          className="mt-2 inline-flex h-12 items-center justify-center border border-[#1a1a1a]/25 px-10 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1a1a1a] transition-colors duration-700 hover:border-[#8c734b] hover:text-[#8c734b]"
        >
          Return Home
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* 01 — About You */}
      <SectionCard n="01" title="About You">
        <div className="flex flex-col gap-5">
          <div className="max-w-[200px]">
            <label className={lbl} htmlFor="bf-title">Title</label>
            <select id="bf-title" defaultValue="" className={`${field} appearance-none`}>
              <option value="" disabled className="text-black">Select</option>
              {titles.map((t) => (
                <option key={t} value={t} className="text-black">{t}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={lbl} htmlFor="bf-first">First Name</label>
              <input id="bf-first" type="text" required placeholder="Your first name" className={field} />
            </div>
            <div>
              <label className={lbl} htmlFor="bf-last">Last Name</label>
              <input id="bf-last" type="text" required placeholder="Your last name" className={field} />
            </div>
            <div className="sm:col-span-2">
              <label className={lbl} htmlFor="bf-email">Email Address</label>
              <input id="bf-email" type="email" required placeholder="name@example.com" className={field} />
            </div>
            <div>
              <label className={lbl} htmlFor="bf-whatsapp">Telephone / WhatsApp</label>
              <input id="bf-whatsapp" type="tel" placeholder="+1 234 567 8900" className={field} />
            </div>
            <div>
              <label className={lbl} htmlFor="bf-country">Country of Residence</label>
              <input id="bf-country" type="text" placeholder="e.g. United Kingdom" className={field} />
            </div>
            <div>
              <label className={lbl} htmlFor="bf-contact-method">Preferred Contact Method</label>
              <select id="bf-contact-method" defaultValue="" className={`${field} appearance-none`}>
                <option value="" disabled className="text-black">Select</option>
                {contactMethods.map((c) => (
                  <option key={c} value={c} className="text-black">{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 02 — Your Journey */}
      <SectionCard n="02" title="Your Journey">
        <div className="flex flex-col gap-6">
          <div>
            <label className={lbl} htmlFor="bf-destinations">Destinations of Interest</label>
            <input
              id="bf-destinations"
              type="text"
              placeholder="e.g. Kenya, Tanzania, Zanzibar — or anywhere you have in mind"
              className={field}
            />
          </div>

          <div>
            <p className={lbl}>Experience Types</p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {experienceOptions.map((exp) => (
                <button
                  key={exp}
                  type="button"
                  onClick={() => toggle(exp)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-500 ${
                    experiences.includes(exp)
                      ? "border-[#8c734b] bg-[#8c734b] text-[#faf8f4]"
                      : "border-[#1a1a1a]/18 text-[#1a1a1a] hover:border-[#8c734b]/60"
                  }`}
                >
                  {exp}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={lbl} htmlFor="bf-month">Preferred Travel Month</label>
              <select id="bf-month" defaultValue="" className={`${field} appearance-none`}>
                <option value="" disabled className="text-black">Select month</option>
                {months.map((m) => (
                  <option key={m} value={m} className="text-black">{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl} htmlFor="bf-year">Year</label>
              <select id="bf-year" defaultValue="" className={`${field} appearance-none`}>
                <option value="" disabled className="text-black">Select year</option>
                {years.map((y) => (
                  <option key={y} value={y} className="text-black">{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl} htmlFor="bf-duration">Trip Duration</label>
              <select id="bf-duration" defaultValue="" className={`${field} appearance-none`}>
                <option value="" disabled className="text-black">How long?</option>
                {durations.map((d) => (
                  <option key={d} value={d} className="text-black">{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl} htmlFor="bf-aviation">Private Aviation & Transfers</label>
              <select id="bf-aviation" defaultValue="" className={`${field} appearance-none`}>
                <option value="" disabled className="text-black">Select</option>
                {aviationOptions.map((a) => (
                  <option key={a} value={a} className="text-black">{a}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 03 — Your Party */}
      <SectionCard n="03" title="Your Party">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={lbl} htmlFor="bf-travellers">Size of Your Party</label>
            <input id="bf-travellers" type="number" min={1} max={100} required placeholder="e.g. 2" className={field} />
          </div>
          <div>
            <label className={lbl} htmlFor="bf-group-type">Composition</label>
            <select id="bf-group-type" defaultValue="" className={`${field} appearance-none`}>
              <option value="" disabled className="text-black">Who is travelling?</option>
              <option value="couple" className="text-black">Couple</option>
              <option value="family" className="text-black">Family with children</option>
              <option value="friends" className="text-black">Private group of friends</option>
              <option value="solo" className="text-black">Solo traveller</option>
              <option value="corporate" className="text-black">Corporate or incentive group</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={lbl} htmlFor="bf-requirements">
              Dietary, Medical or Accessibility Requirements
            </label>
            <textarea
              id="bf-requirements"
              placeholder="Anything our team should be aware of in advance. Leave blank if none."
              rows={3}
              className={area}
            />
          </div>
        </div>
      </SectionCard>

      {/* 04 — Preferences */}
      <SectionCard n="04" title="Preferences">
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={lbl} htmlFor="bf-budget">Indicative Budget (whole journey, all travellers)</label>
              <select id="bf-budget" defaultValue="" className={`${field} appearance-none`}>
                <option value="" disabled className="text-black">Select a range</option>
                {budgetRanges.map((r) => (
                  <option key={r} value={r} className="text-black">{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl} htmlFor="bf-hearabout">How Did You Hear of Us?</label>
              <select id="bf-hearabout" defaultValue="" className={`${field} appearance-none`}>
                <option value="" disabled className="text-black">Select one</option>
                {hearAboutOptions.map((o) => (
                  <option key={o} value={o} className="text-black">{o}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={lbl} htmlFor="bf-notes">How Can We Make This Yours?</label>
            <textarea
              id="bf-notes"
              placeholder="Tell us about the experience you have in mind — the occasion, the pace, the people, the details that matter. The more you share, the more precisely we can design for you."
              rows={6}
              className={area}
            />
          </div>
        </div>
      </SectionCard>

      {/* Submit */}
      <div className="flex flex-col gap-4 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-15 w-full items-center justify-center bg-[#1a1a1a] text-[11px] font-semibold uppercase tracking-[0.3em] text-[#faf8f4] transition-colors duration-700 hover:bg-[#8c734b] disabled:opacity-50"
        >
          {submitting ? "Sending…" : "Submit Your Enquiry"}
        </button>
        {error && (
          <p className="text-center text-xs leading-relaxed text-red-700">
            {error}
          </p>
        )}
        <p className="text-center text-xs leading-relaxed text-[#1a1a1a]/40">
          Held in the strictest confidence. Reviewed personally by a senior
          planner, with a response within one business day.
        </p>
      </div>
    </form>
  );
}
