import AutoRecheck from "@/components/payments/AutoRecheck";
import {
  ActionRow,
  ContactLine,
  DetailList,
  LinkUnavailable,
  PaymentShell,
  StatusPanel,
} from "@/components/payments/PaymentPage";
import { primaryButton, secondaryButton } from "@/components/payments/styles";
import { assessTransaction, REFERENCE_PATTERN, type Assessment } from "@/lib/payments/checkout";
import { CONTACT_EMAIL, isTestMode, PAYMENT_TYPES } from "@/lib/payments/config";
import { requirePaymentsEnabledAtRequest } from "@/lib/payments/guard";
import { decodePaymentLink, isLinkExpired, type PaymentLink } from "@/lib/payments/link-token";
import { formatMoney } from "@/lib/payments/money";
import { PaystackApiError, verifyTransaction } from "@/lib/payments/paystack";

/**
 * Paystack sends the client back here with ?reference=... (and trxref).
 * The reference is verified with Paystack on the server; this page never
 * trusts the query string and sends no emails (the webhook does).
 */
type Outcome =
  | Assessment
  | { state: "missing" }
  | { state: "unavailable" };

async function checkPayment(reference: string | null, link: PaymentLink): Promise<Outcome> {
  if (!reference || !REFERENCE_PATTERN.test(reference)) return { state: "missing" };
  try {
    const tx = await verifyTransaction(reference);
    const assessment = assessTransaction(tx, link);
    if (assessment.state === "rejected") {
      console.warn(`[payments] return page rejected ${reference}: ${assessment.why}`);
    }
    return assessment;
  } catch (err) {
    if (err instanceof PaystackApiError && (err.httpStatus === 400 || err.httpStatus === 404)) {
      console.warn(`[payments] return page: Paystack has no transaction ${reference}`);
      return { state: "missing" };
    }
    const detail = err instanceof PaystackApiError ? `Paystack ${err.httpStatus}` : err instanceof Error ? err.name : "unknown";
    console.error(`[payments] return page could not verify ${reference} (${detail})`);
    return { state: "unavailable" };
  }
}

function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default async function CompletePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePaymentsEnabledAtRequest();
  const { token } = await params;
  const query = await searchParams;

  const decoded = decodePaymentLink(token, { allowExpired: true });
  if (!decoded.ok) return <LinkUnavailable reason="invalid" />;
  const link = decoded.link;

  const reference = firstParam(query.reference) ?? firstParam(query.trxref);
  const outcome = await checkPayment(reference, link);

  const payUrl = `/pay/${token}`;
  const canRetry = !isLinkExpired(link);
  const type = PAYMENT_TYPES[link.type].label;
  const shell = { eyebrow: `Private payment · ${link.bookingRef}`, subtitle: link.journey, testMode: isTestMode() };

  if (outcome.state === "success") {
    const p = outcome.payment;
    return (
      <PaymentShell {...shell} title="Payment received">
        <StatusPanel tone="success" title="Thank you">
          <p className="text-base leading-relaxed text-[#1a1a1a]/60">
            Your {type.toLowerCase()} has been received and confirmed. A receipt will follow by email, and your
            planner will be in touch with the next steps.
          </p>
          <div className="w-full text-left">
            <DetailList
              rows={[
                ["Amount paid", formatMoney(p.amount, p.currency)],
                ["Journey", link.journey],
                ["Booking reference", link.bookingRef],
                ["Payment reference", p.reference],
              ]}
            />
          </div>
        </StatusPanel>
      </PaymentShell>
    );
  }

  if (outcome.state === "pending" || outcome.state === "unavailable") {
    const thisPage = `${payUrl}/complete?reference=${encodeURIComponent(reference ?? "")}`;
    return (
      <PaymentShell {...shell} title="Almost there">
        <StatusPanel tone="pending" title="Your payment is being confirmed">
          <p className="text-base leading-relaxed text-[#1a1a1a]/60">
            {outcome.state === "pending"
              ? "Your bank is still processing this payment. It usually takes a moment; some methods take a few minutes."
              : "We couldn't reach our payment provider to confirm this payment just now."}{" "}
            Please don&apos;t pay a second time: this page updates as soon as the payment is confirmed.
          </p>
          <ActionRow>
            <a href={thisPage} className={primaryButton}>
              Check again
            </a>
          </ActionRow>
          <AutoRecheck />
          <p className="text-[13px] text-[#1a1a1a]/50">
            Questions? <ContactLine />
          </p>
        </StatusPanel>
      </PaymentShell>
    );
  }

  const failedCopy =
    outcome.state === "failed" && outcome.status === "reversed"
      ? "This payment was reversed by the bank."
      : outcome.state === "failed"
        ? "Your payment didn't go through, and no money was taken for this attempt."
        : "We couldn't match this payment to your link.";

  return (
    <PaymentShell {...shell} title="Payment not completed">
      <StatusPanel tone="failed" title="Your payment wasn't completed">
        <p className="text-base leading-relaxed text-[#1a1a1a]/60">
          {failedCopy}{" "}
          {canRetry
            ? "You can try again with the same card or another payment method."
            : "This link has now closed, so please contact us for a new one."}
        </p>
        <ActionRow>
          {canRetry && (
            <a href={payUrl} className={primaryButton}>
              Try again
            </a>
          )}
          <a href={`mailto:${CONTACT_EMAIL}`} className={secondaryButton}>
            Contact us
          </a>
        </ActionRow>
      </StatusPanel>
    </PaymentShell>
  );
}
