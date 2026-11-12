import type { Metadata } from "next";
import { requirePaymentsEnabled } from "@/lib/payments/guard";

export const metadata: Metadata = {
  title: "Payments Studio — The African Wanderlusts",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  requirePaymentsEnabled();
  return children;
}
