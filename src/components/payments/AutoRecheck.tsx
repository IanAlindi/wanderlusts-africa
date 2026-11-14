"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * On the "being confirmed" page: asks the server again every few seconds, so
 * the page turns into "Thank you" by itself once Paystack confirms. Stops
 * after about a minute and leaves the "Check again" button.
 */
export default function AutoRecheck({ everySeconds = 5, maxChecks = 12 }: { everySeconds?: number; maxChecks?: number }) {
  const router = useRouter();
  const [checks, setChecks] = useState(0);

  useEffect(() => {
    if (checks >= maxChecks) return;
    const timer = setTimeout(() => {
      router.refresh();
      setChecks((n) => n + 1);
    }, everySeconds * 1000);
    return () => clearTimeout(timer);
  }, [checks, everySeconds, maxChecks, router]);

  return (
    <p aria-live="polite" className="flex items-center gap-2 text-[13px] text-[#1a1a1a]/50">
      {checks < maxChecks ? (
        <>
          <span className="size-3 animate-spin rounded-full border-2 border-[#8c734b] border-r-transparent" aria-hidden="true" />
          Checking again automatically…
        </>
      ) : (
        "Still waiting? Use Check again in a moment, or write to us."
      )}
    </p>
  );
}
