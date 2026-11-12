import type { Metadata } from "next";
import { requirePaymentsEnabled } from "@/lib/payments/guard";

export const metadata: Metadata = {
  title: "Private payment — The African Wanderlusts",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  // The link token is in the URL: never send it on to Paystack or anyone else.
  referrer: "no-referrer",
};

export default function PayLayout({ children }: { children: React.ReactNode }) {
  requirePaymentsEnabled();
  return children;
}
