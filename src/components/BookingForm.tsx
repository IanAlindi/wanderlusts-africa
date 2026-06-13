"use client";

import { useState } from "react";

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
  "Under $10,000",
  "$10,000 – $25,000",
  "$25,000 – $50,000",
  "$50,000 – $100,000",
  "$100,000+",
  "Prefer not to say",
];

const experienceOptions = [
  "Wildlife Safaris",
  "Beach Escapes",
  "Cultural Journeys",
  "Private Tours",
  "Food & Wine",
  "Desert Expeditions",
];

const hearAboutOptions = [
  "Instagram",
  "TikTok",
  "Word of mouth",
  "Google Search",
  "Travel magazine",
  "LinkedIn",
  "Other",
];

const field =
  "h-14 w-full rounded-xl border border-[#1a1a1a]/12 bg-white px-5 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#1a1a1a]/40 focus:ring-2 focus:ring-[#1a1a1a]/6";

const lbl =
  "mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-[#1a1a1a]/40";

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
    <div className="rounded-3xl bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.05)] lg:p-10">
      <div className="mb-8 flex items-center gap-4 border-b border-[#1a1a1a]/8 pb-6">
        <span className="font-serif text-4xl leading-none text-[#1a1a1a]/12">
          {n}
        </span>
        <span className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#1a1a1a]">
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

  const toggle = (v: string) =>
    setExperiences((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-8 rounded-3xl bg-white py-28 px-12 text-center shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1a1a1a]">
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
            Your application is in.
          </h2>
          <p className="text-base leading-relaxed text-[#1a1a1a]/55">
            We&apos;ll review your details and come back to you with a private
            itinerary outline within one business day. Keep an eye on your
            inbox — and WhatsApp if you shared your number.
          </p>
        </div>
        <a
          href="/"
          className="mt-2 inline-flex h-11 items-center justify-center rounded-full border border-[#1a1a1a]/20 px-8 text-sm font-medium text-[#1a1a1a] transition-colors hover:border-[#1a1a1a]"
        >
          ← Back to home
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
      className="flex flex-col gap-6"
    >
      {/* 01 — Personal Details */}
      <SectionCard n="01" title="Personal Details">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={lbl} htmlFor="bf-first">
              First Name
            </label>
            <input
              id="bf-first"
              type="text"
              required
              placeholder="Your first name"
              className={field}
            />
          </div>
          <div>
            <label className={lbl} htmlFor="bf-last">
              Last Name
            </label>
            <input
              id="bf-last"
              type="text"
              required
              placeholder="Your last name"
              className={field}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={lbl} htmlFor="bf-email">
              Email Address
            </label>
            <input
              id="bf-email"
              type="email"
              required
              placeholder="hello@example.com"
              className={field}
            />
          </div>
          <div>
            <label className={lbl} htmlFor="bf-whatsapp">
              WhatsApp / Phone
            </label>
            <input
              id="bf-whatsapp"
              type="tel"
              placeholder="+1 234 567 8900"
              className={field}
            />
          </div>
          <div>
            <label className={lbl} htmlFor="bf-country">
              Country of Residence
            </label>
            <input
              id="bf-country"
              type="text"
              placeholder="e.g. United Kingdom"
              className={field}
            />
          </div>
        </div>
      </SectionCard>

      {/* 02 — Your Journey */}
      <SectionCard n="02" title="Your Journey">
        <div className="flex flex-col gap-6">
          <div>
            <label className={lbl} htmlFor="bf-destinations">
              Destinations of Interest
            </label>
            <input
              id="bf-destinations"
              type="text"
              placeholder="e.g. Kenya, Tanzania, Zanzibar — or anywhere you're dreaming of"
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
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    experiences.includes(exp)
                      ? "border-[#1a1a1a] bg-[#1a1a1a] text-[#faf8f4]"
                      : "border-[#1a1a1a]/18 text-[#1a1a1a] hover:border-[#1a1a1a]/45"
                  }`}
                >
                  {exp}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={lbl} htmlFor="bf-month">
                Preferred Travel Month
              </label>
              <select
                id="bf-month"
                defaultValue=""
                className={`${field} appearance-none`}
              >
                <option value="" disabled className="text-black">
                  Select month
                </option>
                {months.map((m) => (
                  <option key={m} value={m} className="text-black">
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl} htmlFor="bf-year">
                Year
              </label>
              <select
                id="bf-year"
                defaultValue=""
                className={`${field} appearance-none`}
              >
                <option value="" disabled className="text-black">
                  Select year
                </option>
                {years.map((y) => (
                  <option key={y} value={y} className="text-black">
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl} htmlFor="bf-duration">
                Trip Duration
              </label>
              <select
                id="bf-duration"
                defaultValue=""
                className={`${field} appearance-none`}
              >
                <option value="" disabled className="text-black">
                  How long?
                </option>
                {durations.map((d) => (
                  <option key={d} value={d} className="text-black">
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl} htmlFor="bf-flexibility">
                Date Flexibility
              </label>
              <select
                id="bf-flexibility"
                defaultValue=""
                className={`${field} appearance-none`}
              >
                <option value="" disabled className="text-black">
                  How flexible?
                </option>
                <option value="fixed" className="text-black">
                  Fixed dates
                </option>
                <option value="flexible-1" className="text-black">
                  Flexible by 1 – 2 weeks
                </option>
                <option value="flexible-open" className="text-black">
                  Very flexible — open to suggestions
                </option>
              </select>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 03 — Your Group */}
      <SectionCard n="03" title="Your Group">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={lbl} htmlFor="bf-travellers">
              Number of Travellers
            </label>
            <input
              id="bf-travellers"
              type="number"
              min={1}
              max={100}
              required
              placeholder="e.g. 2"
              className={field}
            />
          </div>
          <div>
            <label className={lbl} htmlFor="bf-group-type">
              Group Type
            </label>
            <select
              id="bf-group-type"
              defaultValue=""
              className={`${field} appearance-none`}
            >
              <option value="" disabled className="text-black">
                Who&apos;s travelling?
              </option>
              <option value="couple" className="text-black">
                Couple
              </option>
              <option value="family" className="text-black">
                Family with children
              </option>
              <option value="friends" className="text-black">
                Group of friends
              </option>
              <option value="solo" className="text-black">
                Solo traveller
              </option>
              <option value="corporate" className="text-black">
                Corporate / incentive group
              </option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={lbl} htmlFor="bf-requirements">
              Dietary, Medical or Accessibility Requirements
            </label>
            <textarea
              id="bf-requirements"
              placeholder="Any requirements we should know about? Leave blank if none."
              rows={3}
              className="w-full rounded-xl border border-[#1a1a1a]/12 bg-white px-5 py-4 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#1a1a1a]/40 focus:ring-2 focus:ring-[#1a1a1a]/6"
            />
          </div>
        </div>
      </SectionCard>

      {/* 04 — Budget & Notes */}
      <SectionCard n="04" title="Budget & Notes">
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={lbl} htmlFor="bf-budget">
                Budget Range (Total Trip)
              </label>
              <select
                id="bf-budget"
                defaultValue=""
                className={`${field} appearance-none`}
              >
                <option value="" disabled className="text-black">
                  Select a range
                </option>
                {budgetRanges.map((r) => (
                  <option key={r} value={r} className="text-black">
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl} htmlFor="bf-hearabout">
                How Did You Hear About Us?
              </label>
              <select
                id="bf-hearabout"
                defaultValue=""
                className={`${field} appearance-none`}
              >
                <option value="" disabled className="text-black">
                  Select one
                </option>
                {hearAboutOptions.map((o) => (
                  <option key={o} value={o} className="text-black">
                    {o}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={lbl} htmlFor="bf-notes">
              Anything Else We Should Know?
            </label>
            <textarea
              id="bf-notes"
              placeholder="Tell us about the kind of experience you're after — the more you share, the better we can design for you."
              rows={6}
              className="w-full rounded-xl border border-[#1a1a1a]/12 bg-white px-5 py-4 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#1a1a1a]/40 focus:ring-2 focus:ring-[#1a1a1a]/6"
            />
          </div>
        </div>
      </SectionCard>

      {/* Submit */}
      <div className="flex flex-col gap-4 pt-2">
        <button
          type="submit"
          className="inline-flex h-15 w-full items-center justify-center bg-[#1a1a1a] text-[11px] font-semibold uppercase tracking-[0.3em] text-[#faf8f4] transition-colors duration-700 hover:bg-[#8c734b]"
        >
          Submit Your Application →
        </button>
        <p className="text-center text-xs leading-relaxed text-[#1a1a1a]/38">
          No obligation. We respond within one business day. Your details are
          never shared with third parties.
        </p>
      </div>
    </form>
  );
}
