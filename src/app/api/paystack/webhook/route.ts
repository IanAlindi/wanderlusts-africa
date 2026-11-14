import { after } from "next/server";
import { assessTransaction, REFERENCE_PATTERN } from "@/lib/payments/checkout";
import { PaymentsConfigError } from "@/lib/payments/config";
import { sendPaymentNotification, sendPaymentReceipt } from "@/lib/payments/emails";
import { paymentsDisabledResponse } from "@/lib/payments/guard";
import { isValidWebhookSignature, PaystackApiError, verifyTransaction } from "@/lib/payments/paystack";

/**
 * Paystack webhook. Checks x-paystack-signature on the raw body, answers 200
 * straight away, then (after the response) verifies the transaction with
 * Paystack and sends the client receipt and the internal notification.
 *
 * There is no database, so a Paystack retry or a manual resend of the same
 * event sends the emails again. Only Paystack references are logged.
 */

export const maxDuration = 60;

const MAX_BODY_BYTES = 512 * 1024;

export function GET() {
  return new Response("Not found", { status: 404 });
}

export async function POST(request: Request) {
  const disabled = paymentsDisabledResponse();
  if (disabled) return disabled;

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return new Response("Payload too large", { status: 413 });
  }

  let signatureOk: boolean;
  try {
    signatureOk = isValidWebhookSignature(rawBody, request.headers.get("x-paystack-signature"));
  } catch (err) {
    if (err instanceof PaymentsConfigError) {
      console.error(`[payments] webhook misconfigured: ${err.message}`);
      return new Response("Server misconfigured", { status: 500 });
    }
    throw err;
  }
  if (!signatureOk) {
    console.warn("[payments] webhook rejected: invalid signature");
    return new Response("Invalid signature", { status: 401 });
  }

  let event: { event?: unknown; data?: { reference?: unknown } } | null;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  // Signed by Paystack but not for us: acknowledge so it isn't retried.
  if (event?.event !== "charge.success") return new Response("Ignored", { status: 200 });
  const reference = event.data?.reference;
  if (typeof reference !== "string" || !REFERENCE_PATTERN.test(reference)) {
    return new Response("Ignored", { status: 200 });
  }

  after(() => handleChargeSuccess(reference));
  return new Response("OK", { status: 200 });
}

function errorCode(err: unknown): string {
  if (err instanceof PaystackApiError) return `Paystack ${err.httpStatus}`;
  const code = (err as { code?: unknown })?.code;
  if (typeof code === "string") return code;
  return err instanceof Error ? err.name : "unknown";
}

async function handleChargeSuccess(reference: string) {
  let assessment;
  try {
    // Never trust the event body: fetch the transaction from Paystack again.
    assessment = assessTransaction(await verifyTransaction(reference));
  } catch (err) {
    console.error(`[payments] webhook could not verify ${reference} (${errorCode(err)})`);
    return;
  }

  if (assessment.state !== "success") {
    const why = assessment.state === "rejected" ? assessment.why : `status is ${assessment.state}`;
    console.info(`[payments] webhook ignored ${reference}: ${why}`);
    return;
  }

  // Receipt first (retried), then the team notification, which says so if the
  // receipt couldn't be sent, so nobody is left without one unnoticed.
  let receiptFailed = false;
  try {
    await sendPaymentReceipt(assessment.payment);
  } catch (err) {
    receiptFailed = true;
    console.error(`[payments] receipt email failed for ${reference} (${errorCode(err)})`);
  }
  try {
    await sendPaymentNotification(assessment.payment, { receiptFailed });
  } catch (err) {
    console.error(`[payments] notification email failed for ${reference} (${errorCode(err)})`);
  }
  console.info(`[payments] webhook processed ${reference}`);
}
