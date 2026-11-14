import PayButton from "@/components/payments/PayButton";
import {
  ActionRow,
  ContactLine,
  DetailList,
  LinkUnavailable,
  PaymentShell,
  StatusPanel,
} from "@/components/payments/PaymentPage";
import { card } from "@/components/payments/styles";
import { findPaidPayment, isCurrencyAccepted } from "@/lib/payments/checkout";
import { isTestMode, PAYMENT_TYPES } from "@/lib/payments/config";
import type { ConfirmedPayment } from "@/lib/payments/emails";
import { requirePaymentsEnabledAtRequest } from "@/lib/payments/guard";
import { decodePaymentLink, isLinkExpired, type PaymentLink } from "@/lib/payments/link-token";
import { formatDate, formatMoney } from "@/lib/payments/money";
import { PaystackApiError } from "@/lib/payments/paystack";

/** Safaricom's per-payment M-Pesa limit (KES 150,000), in cents. */
const MPESA_MAX_KES_SUBUNITS = 150_000_00;

export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  await requirePaymentsEnabledAtRequest();
  const { token } = await params;

  // Expired links still decode here so a link paid before it expired shows "received".
  const decoded = decodePaymentLink(token, { allowExpired: true });
  if (!decoded.ok) return <LinkUnavailable reason="invalid" />;
  const link = decoded.link;

  const [paid, payable] = await Promise.all([
    findPaidPayment(link).catch((err: unknown) => {
      // Not fatal: "Pay securely" checks again before opening the checkout.
      const detail = err instanceof PaystackApiError ? `Paystack ${err.httpStatus}` : err instanceof Error ? err.name : "unknown";
      console.error(`[payments] paid-status check failed for booking ${link.bookingRef} (${detail})`);
      return null as ConfirmedPayment | null;
    }),
    isCurrencyAccepted(link.currency),
  ]);

  if (paid) return <PaymentReceived link={link} payment={paid} />;
  if (isLinkExpired(link)) return <LinkUnavailable reason="expired" />;
  return <PaymentDue link={link} token={token} payable={payable} />;
}

function PaymentDue({ link, token, payable }: { link: PaymentLink; token: string; payable: boolean }) {
  const type = PAYMENT_TYPES[link.type].label;
  const amount = formatMoney(link.amount, link.currency);
  const due = formatDate(link.dueDate);

  return (
    <PaymentShell
      eyebrow={`Private payment · ${link.bookingRef}`}
      title={`Your ${type.toLowerCase()}`}
      subtitle={link.journey}
      testMode={isTestMode()}
    >
      {/* minmax(0,1fr) + overflow-wrap:anywhere: long unbroken text (e.g. a URL in a note) wraps
          instead of widening the column and pushing the payment box off screen. */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className={`${card} flex min-w-0 flex-col gap-8 [overflow-wrap:anywhere]`}>
          <div className="flex flex-col gap-4">
            <p className="font-serif text-2xl text-[#1a1a1a]">Dear {link.clientName},</p>
            <p className="whitespace-pre-line text-base leading-relaxed text-[#1a1a1a]/65">{link.summary}</p>
          </div>
          {link.note && (
            <blockquote className="whitespace-pre-line border-l-2 border-[#8c734b] bg-[#f2ece1] px-6 py-5 font-serif text-[17px] italic leading-relaxed text-[#1a1a1a]/80">
              {link.note}
            </blockquote>
          )}
          <DetailList
            rows={[
              ["Journey", link.journey],
              ["Payment", type],
              ["Amount", amount],
              ["Due by", due],
              ["Booking reference", link.bookingRef],
            ]}
          />
        </div>

        <aside className={`${card} flex min-w-0 flex-col gap-6 [overflow-wrap:anywhere] lg:sticky lg:top-32`}>
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/45">Amount due</p>
            <p className="font-serif text-4xl tracking-tight text-[#1a1a1a] sm:text-5xl">{amount}</p>
            <p className="text-sm text-[#1a1a1a]/55">
              {type} · due by {due}
            </p>
          </div>
          {payable ? (
            <>
              <PayButton token={token} />
              {link.currency === "KES" && link.amount > MPESA_MAX_KES_SUBUNITS && (
                <p className="text-[13px] leading-relaxed text-[#1a1a1a]/60">
                  M-Pesa can&apos;t take more than KES 150,000 in one payment, so please pay this amount by card.
                </p>
              )}
            </>
          ) : (
            <p role="status" className="border-l-2 border-[#8c734b] bg-[#f2ece1] px-5 py-4 text-[14px] leading-relaxed text-[#1a1a1a]/75">
              Online payment in {link.currency} isn&apos;t available just yet. Please write to us at <ContactLine /> and
              your planner will arrange this payment with you.
            </p>
          )}
          <p className="flex items-start gap-3 text-[13px] leading-relaxed text-[#1a1a1a]/55">
            <svg viewBox="0 0 24 24" fill="none" stroke="#8c734b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-4 shrink-0" aria-hidden="true">
              <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
              <polyline points="9 12 11 14 15 10" />
            </svg>
            <span>Payments are processed securely by Paystack. Your card details are never shared with us.</span>
          </p>
          <p className="border-t border-[#1a1a1a]/8 pt-5 text-[13px] text-[#1a1a1a]/50">
            Questions about this payment? <ContactLine />
          </p>
        </aside>
      </div>
    </PaymentShell>
  );
}

function PaymentReceived({ link, payment }: { link: PaymentLink; payment: ConfirmedPayment }) {
  const type = PAYMENT_TYPES[link.type].label;
  return (
    <PaymentShell eyebrow={`Private payment · ${link.bookingRef}`} title="Payment received" subtitle={link.journey} testMode={isTestMode()}>
      <StatusPanel tone="success" title="Payment received, thank you">
        <p className="text-base leading-relaxed text-[#1a1a1a]/60">
          Your {type.toLowerCase()} for {link.journey} has been received. Your planner will be in touch with the
          next steps.
        </p>
        <div className="w-full text-left">
          <DetailList
            rows={[
              ["Amount paid", formatMoney(payment.amount, payment.currency)],
              ["Booking reference", link.bookingRef],
              ["Payment reference", payment.reference],
            ]}
          />
        </div>
        <ActionRow>
          <p className="text-[13px] text-[#1a1a1a]/50">
            Questions? <ContactLine />
          </p>
        </ActionRow>
      </StatusPanel>
    </PaymentShell>
  );
}
