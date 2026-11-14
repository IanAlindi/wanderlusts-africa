"use client";

import { useActionState, useEffect } from "react";
import { startPayment, type StartPaymentState } from "@/app/pay/actions";
import { errorText, primaryButton } from "./styles";

const INITIAL: StartPaymentState = {};

export default function PayButton({ token }: { token: string }) {
  const [state, action, pending] = useActionState(startPayment, INITIAL);

  useEffect(() => {
    // Pressing Back on Paystack's page can restore this page from the browser's
    // memory with the button frozen on "Opening secure checkout…". Load it
    // afresh instead, which also shows "Payment received" if they did pay.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="token" value={token} />
      <button type="submit" disabled={pending || state.paid} aria-busy={pending || undefined} className={`${primaryButton} w-full`}>
        {pending ? (
          <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
            <rect x="4" y="11" width="16" height="10" rx="1.5" />
            <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
          </svg>
        )}
        {pending ? "Opening secure checkout…" : "Pay securely"}
      </button>
      {state.error && (
        <p role="alert" className={state.paid ? "mt-2 text-[13px] text-[#1a1a1a]/70" : errorText}>
          {state.error}
        </p>
      )}
    </form>
  );
}
