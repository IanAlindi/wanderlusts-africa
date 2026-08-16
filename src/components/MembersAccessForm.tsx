"use client";

import { useState } from "react";
import { collectFormFields } from "@/lib/collectFormFields";

const titles = ["Mr", "Mrs", "Ms", "Mx", "Dr", "Prof", "Other"];

const travelFrequency = [
  "1 – 2 journeys a year",
  "3 – 4 journeys a year",
  "5 or more journeys a year",
  "Varies",
];

const introducedBy = [
  "An existing member",
  "A travel advisor or concierge",
  "A previous journey with us",
  "Press or editorial",
  "Private referral",
  "Other",
];

const interests = [
  "Priority planning",
  "Invitation-only journeys",
  "Early access to releases",
  "Concierge support",
  "The Giving Circle",
];

const field =
  "h-14 w-full rounded-none border border-[#1a1a1a]/15 bg-white px-5 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/25";

const area =
  "w-full rounded-none border border-[#1a1a1a]/15 bg-white px-5 py-4 text-[15px] text-[#1a1a1a] placeholder-[#1a1a1a]/30 outline-none transition focus:border-[#8c734b] focus:ring-1 focus:ring-[#8c734b]/25";

const lbl =
  "mb-2 block text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/45";

export default function MembersAccessForm() {
  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (v: string) =>
    setSelected((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const fields = collectFormFields(e.currentTarget, [
      { label: "What Matters Most to You", value: selected.join(", ") },
    ]);

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formName: "Membership Access Request",
          subjectLine: "New membership access request — The African Wanderlusts",
          fields,
        }),
      });
      if (!res.ok) throw new Error();
      setSubmitted(true);
    } catch {
      setError(
        "Something went wrong sending your request. Please try again, or email us directly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="membership-access" className="mx-auto max-w-[1440px] px-8 py-28">
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_1fr] lg:gap-24">

        {/* Left — framing */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#8c734b]">
            Membership Access
          </p>
          <h2 className="mt-8 font-serif text-[42px] leading-[1.06] tracking-tight text-[#1a1a1a] sm:text-5xl lg:text-[56px]">
            Request
            <br />
            <span className="italic text-[#1a1a1a]/40">Membership Access</span>
          </h2>
          <p className="mt-8 max-w-md text-[15px] leading-relaxed text-[#1a1a1a]/70">
            Membership is extended by request and by introduction. Share a little
            about how and how often you travel, and a senior planner will be in
            touch personally to discuss whether it is the right fit.
          </p>

          <div className="mt-10 border-t border-[#1a1a1a]/15 pt-8">
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#1a1a1a]/40">
              Prefer to speak with us directly?
            </p>
            <a
              href="mailto:info@theafricanwanderlusts.com"
              className="mt-3 inline-block text-sm text-[#1a1a1a] underline decoration-[#1a1a1a]/30 underline-offset-4 transition-colors duration-700 hover:text-[#8c734b] hover:decoration-[#8c734b]"
            >
              info@theafricanwanderlusts.com
            </a>
          </div>
        </div>

        {/* Right — form */}
        <div>
          {submitted ? (
            <div className="flex flex-col items-start gap-5 border border-[#1a1a1a]/10 bg-white px-10 py-20">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#8c734b]">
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
              <h3 className="font-serif text-3xl tracking-tight text-[#1a1a1a]">
                Your request is received.
              </h3>
              <p className="max-w-md text-base leading-relaxed text-[#1a1a1a]/65">
                A senior planner will review your details personally and be in
                touch within one business day. Everything you have shared is held
                in confidence.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-6 border border-[#1a1a1a]/10 bg-white p-8 lg:p-12"
            >
              <div className="max-w-[200px]">
                <label className={lbl} htmlFor="ma-title">Title</label>
                <select id="ma-title" defaultValue="" className={`${field} appearance-none`}>
                  <option value="" disabled className="text-black">Select</option>
                  {titles.map((t) => (
                    <option key={t} value={t} className="text-black">{t}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className={lbl} htmlFor="ma-first">First Name</label>
                  <input id="ma-first" type="text" required placeholder="Your first name" className={field} />
                </div>
                <div>
                  <label className={lbl} htmlFor="ma-last">Last Name</label>
                  <input id="ma-last" type="text" required placeholder="Your last name" className={field} />
                </div>
              </div>

              <div>
                <label className={lbl} htmlFor="ma-email">Email Address</label>
                <input id="ma-email" type="email" required placeholder="name@example.com" className={field} />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className={lbl} htmlFor="ma-phone">Telephone / WhatsApp</label>
                  <input id="ma-phone" type="tel" placeholder="+1 234 567 8900" className={field} />
                </div>
                <div>
                  <label className={lbl} htmlFor="ma-country">Country of Residence</label>
                  <input id="ma-country" type="text" placeholder="e.g. United Kingdom" className={field} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className={lbl} htmlFor="ma-frequency">How Often Do You Travel?</label>
                  <select id="ma-frequency" defaultValue="" className={`${field} appearance-none`}>
                    <option value="" disabled className="text-black">Select</option>
                    {travelFrequency.map((f) => (
                      <option key={f} value={f} className="text-black">{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={lbl} htmlFor="ma-introduced">Introduced By</label>
                  <select id="ma-introduced" defaultValue="" className={`${field} appearance-none`}>
                    <option value="" disabled className="text-black">Select</option>
                    {introducedBy.map((o) => (
                      <option key={o} value={o} className="text-black">{o}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <p className={lbl}>What Matters Most to You?</p>
                <div className="mt-2 flex flex-wrap gap-2.5">
                  {interests.map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggle(i)}
                      className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-500 ${
                        selected.includes(i)
                          ? "border-[#8c734b] bg-[#8c734b] text-[#faf8f4]"
                          : "border-[#1a1a1a]/18 text-[#1a1a1a] hover:border-[#8c734b]/60"
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={lbl} htmlFor="ma-notes">Tell Us a Little About Your Travels</label>
                <textarea
                  id="ma-notes"
                  rows={5}
                  placeholder="Where you have travelled, what you are planning next, and what you would want membership to make easier."
                  className={area}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 inline-flex h-14 w-full items-center justify-center bg-[#1a1a1a] text-[11px] font-semibold uppercase tracking-[0.3em] text-[#faf8f4] transition-colors duration-700 hover:bg-[#8c734b] disabled:opacity-50"
              >
                {submitting ? "Sending…" : "Request Membership Access"}
              </button>
              {error && (
                <p className="text-center text-xs leading-relaxed text-red-700">
                  {error}
                </p>
              )}
              <p className="text-center text-xs leading-relaxed text-[#1a1a1a]/40">
                By request and introduction. Reviewed personally, in confidence,
                with a response within one business day.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
