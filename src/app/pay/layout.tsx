import { privatePageMetadata, requirePaymentsEnabled } from "@/lib/payments/guard";

export function generateMetadata() {
  return privatePageMetadata("Private payment — The African Wanderlusts");
}

export default function PayLayout({ children }: { children: React.ReactNode }) {
  requirePaymentsEnabled();
  return children;
}
