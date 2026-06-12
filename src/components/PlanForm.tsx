"use client";

import Image from "next/image";
import SectionIntro from "./SectionIntro";
import Reveal from "./motion/Reveal";

const inputClass =
  "h-[59px] rounded-[38px] border border-[#fafafa] bg-transparent px-6 text-lg text-white placeholder-[#dfdfdf] outline-none transition focus:border-white focus:ring-2 focus:ring-white/40";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const tripRanges = [
  "Up to $10,000",
  "$10,000 – $25,000",
  "$25,000 – $50,000",
  "$50,000 – $100,000",
  "$100,000+",
];

export default function PlanForm() {
  return (
    <section id="plan" className="mx-auto max-w-[1440px] px-8 pt-24 pb-16">
      <SectionIntro
        eyebrow="Let's Plan Your Journey"
        heading="Tell Us Where"
        headingAccent="Africa Should Take You"
        body="Share a few details about your trip and our team will design a private itinerary around your dates, travel style and interests. We respond within one business day."
      />

      <Reveal delay={0.1} className="relative isolate mt-14 overflow-hidden rounded-2xl">
        <Image
          src="/images/form-bg-camps-bay.jpg"
          alt="Panoramic view of Camps Bay, Cape Town, South Africa"
          fill
          sizes="100vw"
          className="object-cover -z-10"
        />
        <div className="absolute inset-0 -z-10 bg-black/45" />

        <form
          className="mx-auto grid max-w-[1160px] grid-cols-1 gap-5 px-6 py-16 md:grid-cols-2"
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="sr-only" htmlFor="firstName">First Name</label>
          <input
            id="firstName"
            type="text"
            placeholder="First Name"
            required
            className={inputClass}
          />

          <label className="sr-only" htmlFor="lastName">Last Name</label>
          <input
            id="lastName"
            type="text"
            placeholder="Last Name"
            required
            className={inputClass}
          />

          <label className="sr-only" htmlFor="contact">Email / WhatsApp</label>
          <input
            id="contact"
            type="text"
            placeholder="Email / WhatsApp"
            required
            className={`${inputClass} md:col-span-2`}
          />

          <label className="sr-only" htmlFor="destination">Destination</label>
          <input
            id="destination"
            type="text"
            placeholder="Destination"
            required
            className={`${inputClass} md:col-span-2`}
          />

          <label className="sr-only" htmlFor="month">Preferred Travel Month</label>
          <select
            id="month"
            defaultValue=""
            required
            className={`${inputClass} appearance-none`}
          >
            <option value="" disabled className="text-black">
              Preferred Travel Month
            </option>
            {months.map((m) => (
              <option key={m} value={m} className="text-black">
                {m}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="travellers">Number of Travellers</label>
          <input
            id="travellers"
            type="number"
            min={1}
            placeholder="Number of Travellers"
            required
            className={inputClass}
          />

          <label className="sr-only" htmlFor="range">Preferred Trip Range (optional)</label>
          <select
            id="range"
            defaultValue=""
            className={`${inputClass} appearance-none md:col-span-2`}
          >
            <option value="" disabled className="text-black">
              Preferred Trip Range (optional)
            </option>
            {tripRanges.map((r) => (
              <option key={r} value={r} className="text-black">
                {r}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="message">Message</label>
          <textarea
            id="message"
            placeholder="Message"
            rows={4}
            className="rounded-2xl border border-[#fafafa] bg-transparent px-6 py-4 text-lg text-white placeholder-[#dfdfdf] outline-none transition focus:border-white focus:ring-2 focus:ring-white/40 md:col-span-2"
          />

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center rounded-full bg-white px-10 text-base font-semibold text-[#202020] transition-colors hover:bg-white/90"
            >
              Request a Private Itinerary
            </button>
          </div>
        </form>
      </Reveal>
    </section>
  );
}
