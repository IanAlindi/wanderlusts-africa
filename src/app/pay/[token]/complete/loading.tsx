import { LoadingPanel, PaymentShell } from "@/components/payments/PaymentPage";

export default function ConfirmingPayment() {
  return (
    <PaymentShell eyebrow="Private payment" title="Almost there">
      <LoadingPanel
        title="Confirming your payment"
        text="We're confirming your payment with Paystack. It takes a few seconds, so please keep this page open."
      />
    </PaymentShell>
  );
}
