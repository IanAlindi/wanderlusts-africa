import { privatePageMetadata, requirePaymentsEnabled } from "@/lib/payments/guard";

export function generateMetadata() {
  return privatePageMetadata("Payments Studio — The African Wanderlusts");
}

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  requirePaymentsEnabled();
  return children;
}
