"use client";

import Nav from "@/components/Nav";
import { CONTACT_EMAIL } from "@/lib/payments/contact";

/**
 * Last-resort page if something unexpected breaks while loading a payment
 * page. Calm wording, a retry, and a way to reach the team.
 */
export default function PaymentError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <main className="min-h-screen bg-[#faf8f4]">
      <Nav />
      <section className="bg-[#111111] px-8 py-20 text-[#faf8f4] lg:py-24">
        <div className="mx-auto max-w-[1120px]">
          <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.45em] text-[#c5a572]">Private payment</p>
          <h1 className="max-w-3xl font-serif text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Just a moment
          </h1>
        </div>
      </section>
      <section className="mx-auto max-w-[1120px] px-8 py-16 pb-24 lg:py-20">
        <div className="flex flex-col items-center gap-6 border border-[#1a1a1a]/10 bg-white px-8 py-16 text-center sm:px-12 lg:py-20">
          <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a] sm:text-4xl">We couldn&apos;t load this page</h2>
          <p className="max-w-xl text-base leading-relaxed text-[#1a1a1a]/60">
            Something went wrong on our side. Please try again in a moment. If you have already paid, your payment is
            safe and your receipt will arrive by email.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => unstable_retry()}
              className="inline-flex h-14 items-center justify-center bg-[#1a1a1a] px-10 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#faf8f4] transition-colors duration-500 hover:bg-[#8c734b]"
            >
              Try again
            </button>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex h-12 items-center justify-center border border-[#1a1a1a]/25 px-8 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1a1a1a] transition-colors duration-500 hover:border-[#8c734b] hover:text-[#8c734b]"
            >
              Email us
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
