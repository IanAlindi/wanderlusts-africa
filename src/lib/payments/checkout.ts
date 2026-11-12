import { createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import {
  getLinkSecret,
  isCurrency,
  isPaymentType,
  PAYMENT_LINK_SOURCE,
  PAYMENT_TYPES,
  type Currency,
  type PaymentType,
} from "./config";
import type { ConfirmedPayment } from "./emails";
import type { PaymentLink } from "./link-token";
import { findPaidTransaction, readMetadata, type PaystackTransaction } from "./paystack";

/**
 * Turning a payment link into a Paystack transaction, and deciding whether a
 * Paystack transaction really is a payment for one of our links.
 *
 * Paystack checkouts started with a public key can carry any metadata, so the
 * metadata we set is signed with a key derived from PAYMENT_LINK_SECRET. A
 * transaction only counts if the signature matches and the amount and currency
 * Paystack actually charged equal the ones we signed.
 */

/** Paystack allows only letters, digits, "-", "." and "=" in a reference. */
export const REFERENCE_PATTERN = /^[A-Za-z0-9.=-]{1,100}$/;

/** Booking references must be safe to use inside a Paystack reference. */
export const BOOKING_REF_PATTERN = /^[A-Za-z0-9][A-Za-z0-9.-]{0,39}$/;

const SIGNATURE_VERSION = "v1";

function metadataKey(): Buffer {
  return Buffer.from(
    hkdfSync(
      "sha256",
      Buffer.from(getLinkSecret(), "utf8"),
      Buffer.from("wanderlusts-payments"),
      Buffer.from("payment-metadata"),
      32
    )
  );
}

/** e.g. WA-2027-014-DEP-3F9A1C2B7E: unique for every checkout attempt. */
export function paymentReference(link: PaymentLink): string {
  const suffix = randomBytes(5).toString("hex").toUpperCase();
  return `${link.bookingRef}-${PAYMENT_TYPES[link.type].code}-${suffix}`;
}

type SignedFields = {
  reference: string;
  linkId: string;
  bookingRef: string;
  paymentType: PaymentType;
  journey: string;
  clientName: string;
  clientEmail: string;
  amount: number;
  currency: Currency;
};

function sign(f: SignedFields): string {
  const canonical = JSON.stringify([
    SIGNATURE_VERSION,
    f.reference,
    f.linkId,
    f.bookingRef,
    f.paymentType,
    f.journey,
    f.clientName,
    f.clientEmail.trim().toLowerCase(),
    f.amount,
    f.currency,
  ]);
  const mac = createHmac("sha256", metadataKey()).update(canonical, "utf8").digest("base64url");
  return `${SIGNATURE_VERSION}.${mac}`;
}

function sameString(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Metadata for /transaction/initialize. custom_fields show in the Paystack dashboard. */
export function buildMetadata(link: PaymentLink, reference: string): Record<string, unknown> {
  return {
    source: PAYMENT_LINK_SOURCE,
    link_id: link.id,
    booking_ref: link.bookingRef,
    payment_type: link.type,
    journey: link.journey,
    client_name: link.clientName,
    expected_amount: link.amount,
    expected_currency: link.currency,
    signature: sign({
      reference,
      linkId: link.id,
      bookingRef: link.bookingRef,
      paymentType: link.type,
      journey: link.journey,
      clientName: link.clientName,
      clientEmail: link.clientEmail,
      amount: link.amount,
      currency: link.currency,
    }),
    custom_fields: [
      { display_name: "Booking reference", variable_name: "booking_ref", value: link.bookingRef },
      { display_name: "Payment", variable_name: "payment_label", value: PAYMENT_TYPES[link.type].label },
      { display_name: "Journey", variable_name: "journey_title", value: link.journey },
    ],
  };
}

const PENDING_STATUSES = new Set(["ongoing", "pending", "processing", "queued"]);

export type Assessment =
  | { state: "success"; payment: ConfirmedPayment; linkId: string }
  | { state: "pending"; linkId: string }
  | { state: "failed"; linkId: string; status: string }
  /** Not a genuine payment for our links (or not for this link). Safe to log. */
  | { state: "rejected"; why: string };

/**
 * Decides what a Paystack transaction means for us. Pass `link` to also
 * require that it belongs to that specific link.
 */
export function assessTransaction(tx: PaystackTransaction, link?: PaymentLink): Assessment {
  const meta = readMetadata(tx.metadata);
  if (meta.source !== PAYMENT_LINK_SOURCE) return { state: "rejected", why: "not a payment-link transaction" };

  const amount = Number(meta.expected_amount);
  const fields = {
    linkId: meta.link_id,
    bookingRef: meta.booking_ref,
    paymentType: meta.payment_type,
    journey: meta.journey,
    clientName: meta.client_name,
    currency: meta.expected_currency,
    signature: meta.signature,
  };
  if (
    typeof fields.linkId !== "string" ||
    typeof fields.bookingRef !== "string" ||
    !isPaymentType(fields.paymentType) ||
    typeof fields.journey !== "string" ||
    typeof fields.clientName !== "string" ||
    !isCurrency(fields.currency) ||
    typeof fields.signature !== "string" ||
    !Number.isSafeInteger(amount) ||
    amount <= 0
  ) {
    return { state: "rejected", why: "metadata incomplete" };
  }

  const customerEmail = tx.customer?.email ?? "";
  const expectedSignature = sign({
    reference: tx.reference,
    linkId: fields.linkId,
    bookingRef: fields.bookingRef,
    paymentType: fields.paymentType,
    journey: fields.journey,
    clientName: fields.clientName,
    clientEmail: customerEmail,
    amount,
    currency: fields.currency,
  });
  if (!sameString(fields.signature, expectedSignature)) {
    return { state: "rejected", why: "metadata signature mismatch" };
  }

  if (
    link &&
    (fields.linkId !== link.id ||
      amount !== link.amount ||
      fields.currency !== link.currency ||
      customerEmail.trim().toLowerCase() !== link.clientEmail.trim().toLowerCase())
  ) {
    return { state: "rejected", why: "belongs to a different link" };
  }

  if (tx.status === "success") {
    if (tx.amount !== amount || tx.currency !== fields.currency) {
      return { state: "rejected", why: "charged amount or currency differs from the link" };
    }
    return {
      state: "success",
      linkId: fields.linkId,
      payment: {
        reference: tx.reference,
        amount: tx.amount,
        currency: fields.currency,
        paidAt: tx.paid_at,
        channel: tx.channel ?? null,
        clientEmail: customerEmail,
        clientName: fields.clientName,
        journey: fields.journey,
        type: fields.paymentType,
        bookingRef: fields.bookingRef,
      },
    };
  }

  if (PENDING_STATUSES.has(tx.status)) return { state: "pending", linkId: fields.linkId };
  return { state: "failed", linkId: fields.linkId, status: tx.status };
}

/** The confirmed payment for this link, or null if it hasn't been paid. */
export async function findPaidPayment(link: PaymentLink): Promise<ConfirmedPayment | null> {
  const tx = await findPaidTransaction(
    link.clientEmail,
    (t) => assessTransaction(t, link).state === "success"
  );
  if (!tx) return null;
  const assessment = assessTransaction(tx, link);
  return assessment.state === "success" ? assessment.payment : null;
}
