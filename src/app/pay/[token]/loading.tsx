import { LoadingPanel, PaymentShell } from "@/components/payments/PaymentPage";

export default function PaymentLoading() {
  return (
    <PaymentShell eyebrow="Private payment" title="Your payment">
      <LoadingPanel title="Preparing your payment" text="Just a moment while we load your payment details securely." />
    </PaymentShell>
  );
}
