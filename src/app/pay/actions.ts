"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { buildMetadata, findPaidPayment, paymentReference } from "@/lib/payments/checkout";
import { CONTACT_EMAIL, MPESA_MAX_KES_SUBUNITS, resolveBaseUrl } from "@/lib/payments/config";
import { requirePaymentsEnabled } from "@/lib/payments/guard";
import { decodePaymentLink } from "@/lib/payments/link-token";
import { initializeTransaction, PaystackApiError } from "@/lib/payments/paystack";

export type StartPaymentState = { error?: string; paid?: boolean };

function isPaystackCheckout(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && (hostname === "paystack.com" || hostname.endsWith(".paystack.com"));
  } catch {
    return false;
  }
}

function describe(err: unknown): string {
  if (err instanceof PaystackApiError) return `Paystack ${err.httpStatus}: ${err.message}`;
  return err instanceof Error ? err.name : "unknown error";
}

/**
 * "Pay securely". The browser sends only the sealed link token: the amount,
 * currency and email all come from decrypting it again here.
 */
export async function startPayment(_prev: StartPaymentState, formData: FormData): Promise<StartPaymentState> {
  requirePaymentsEnabled();

  const token = formData.get("token");
  const decoded = typeof token === "string" ? decodePaymentLink(token) : null;
  if (!decoded?.ok) {
    return {
      error:
        decoded?.reason === "expired"
          ? `This payment link has expired. Please contact us at ${CONTACT_EMAIL} for a new one.`
          : `This payment link is no longer valid. Please contact us at ${CONTACT_EMAIL}.`,
    };
  }
  const link = decoded.link;

  let checkoutUrl: string;
  let reference = "";
  try {
    if (await findPaidPayment(link)) {
      return { paid: true, error: "This payment has already been received. Thank you." };
    }
    reference = paymentReference(link);
    const base = resolveBaseUrl(await headers());
    const result = await initializeTransaction({
      email: link.clientEmail,
      amount: link.amount,
      currency: link.currency,
      reference,
      callback_url: `${base}/pay/${token}/complete`,
      metadata: buildMetadata(link, reference, { cancelUrl: `${base}/pay/${token}` }),
      // Too large for M-Pesa: show card only rather than a method that would fail.
      channels: link.currency === "KES" && link.amount > MPESA_MAX_KES_SUBUNITS ? ["card"] : undefined,
    });
    if (!isPaystackCheckout(result.authorization_url)) throw new Error("UnexpectedCheckoutUrl");
    checkoutUrl = result.authorization_url;
  } catch (err) {
    console.error(
      `[payments] could not start checkout for booking ${link.bookingRef}${reference ? ` (${reference})` : ""}: ${describe(err)}`
    );
    if (err instanceof PaystackApiError && /currency/i.test(err.message)) {
      return {
        error: `Payments in ${link.currency} aren't available just yet. Please contact us at ${CONTACT_EMAIL} and we'll arrange this with you.`,
      };
    }
    return {
      error: `We couldn't open the secure checkout just now. Please try again in a moment, or contact us at ${CONTACT_EMAIL}.`,
    };
  }

  console.info(`[payments] checkout started ${reference}`);
  redirect(checkoutUrl);
}
