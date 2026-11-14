"use client";

import Link from "next/link";

/** Shown if the Studio hits an unexpected error, with a retry instead of a blank screen. */
export default function StudioError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f4] px-8 py-16">
      <div className="flex w-full max-w-lg flex-col gap-6 border border-[#1a1a1a]/10 bg-white p-8 lg:p-12">
        <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#8c734b]">Payments Studio</p>
        <h1 className="font-serif text-3xl tracking-tight text-[#1a1a1a]">Something went wrong</h1>
        <p className="text-[15px] leading-relaxed text-[#1a1a1a]/60">
          The Studio couldn&apos;t finish loading. Please try again. If it keeps happening, check that Paystack and the
          email settings are working, and share this code with whoever looks after the website:{" "}
          <span className="font-mono text-[13px] text-[#1a1a1a]">{error.digest ?? "no code"}</span>
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="inline-flex h-14 items-center justify-center bg-[#1a1a1a] px-10 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#faf8f4] transition-colors duration-500 hover:bg-[#8c734b]"
          >
            Try again
          </button>
          <Link
            href="/studio/payments"
            className="inline-flex h-14 items-center justify-center border border-[#1a1a1a]/25 px-8 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1a1a1a] transition-colors duration-500 hover:border-[#8c734b] hover:text-[#8c734b]"
          >
            Back to the Studio
          </Link>
        </div>
      </div>
    </main>
  );
}
