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
import {
  acceptedCurrencies,
  findCustomerId,
  findPaidTransaction,
  listTransactions,
  readMetadata,
  type PaystackTransaction,
} from "./paystack";

/**
 * Whether Paystack will take payments in this currency for our account.
 * Unknown (Paystack unreachable) counts as yes, so a hiccup never blocks anyone.
 */
export async function isCurrencyAccepted(currency: Currency): Promise<boolean> {
  const accepted = await acceptedCurrencies();
  return accepted === null || accepted.includes(currency);
}

/** Message for the team when a currency isn't switched on in Paystack yet. */
export function currencyNotEnabledMessage(currency: Currency): string {
  return `${currency} payments aren't switched on for your Paystack account yet, so the client couldn't pay this link. Choose another currency, or ask Paystack support to enable ${currency}.`;
}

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

/**
 * Metadata for /transaction/initialize. custom_fields show in the Paystack
 * dashboard; cancel_action is where Paystack's "Cancel payment" sends the
 * client (back to their payment page rather than a dead end).
 */
export function buildMetadata(
  link: PaymentLink,
  reference: string,
  { cancelUrl }: { cancelUrl?: string } = {}
): Record<string, unknown> {
  return {
    ...(cancelUrl ? { cancel_action: cancelUrl } : {}),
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

/** What our signed metadata says about a transaction. */
export type SignedDetails = {
  linkId: string;
  bookingRef: string;
  paymentType: PaymentType;
  journey: string;
  clientName: string;
  clientEmail: string;
  /** The amount we asked for, in subunits. */
  amount: number;
  currency: Currency;
};

/** Reads our metadata and checks its signature; anything else is rejected. */
export function readSignedDetails(tx: PaystackTransaction): SignedDetails | { rejected: string } {
  const meta = readMetadata(tx.metadata);
  if (meta.source !== PAYMENT_LINK_SOURCE) return { rejected: "not a payment-link transaction" };

  const amount = Number(meta.expected_amount);
  const { link_id, booking_ref, payment_type, journey, client_name, expected_currency, signature } = meta;
  if (
    typeof link_id !== "string" ||
    typeof booking_ref !== "string" ||
    !isPaymentType(payment_type) ||
    typeof journey !== "string" ||
    typeof client_name !== "string" ||
    !isCurrency(expected_currency) ||
    typeof signature !== "string" ||
    !Number.isSafeInteger(amount) ||
    amount <= 0
  ) {
    return { rejected: "metadata incomplete" };
  }

  const details: SignedDetails = {
    linkId: link_id,
    bookingRef: booking_ref,
    paymentType: payment_type,
    journey,
    clientName: client_name,
    clientEmail: tx.customer?.email ?? "",
    amount,
    currency: expected_currency,
  };
  if (!sameString(signature, sign({ reference: tx.reference, ...details }))) {
    return { rejected: "metadata signature mismatch" };
  }
  return details;
}

/**
 * Decides what a Paystack transaction means for us. Pass `link` to also
 * require that it belongs to that specific link.
 */
export function assessTransaction(tx: PaystackTransaction, link?: PaymentLink): Assessment {
  const details = readSignedDetails(tx);
  if ("rejected" in details) return { state: "rejected", why: details.rejected };

  if (
    link &&
    (details.linkId !== link.id ||
      details.amount !== link.amount ||
      details.currency !== link.currency ||
      details.clientEmail.trim().toLowerCase() !== link.clientEmail.trim().toLowerCase())
  ) {
    return { state: "rejected", why: "belongs to a different link" };
  }

  if (tx.status === "success") {
    if (tx.amount !== details.amount || tx.currency !== details.currency) {
      return { state: "rejected", why: "charged amount or currency differs from the link" };
    }
    return {
      state: "success",
      linkId: details.linkId,
      payment: {
        reference: tx.reference,
        amount: tx.amount,
        currency: details.currency,
        paidAt: tx.paid_at,
        channel: tx.channel ?? null,
        clientEmail: details.clientEmail,
        clientName: details.clientName,
        journey: details.journey,
        type: details.paymentType,
        bookingRef: details.bookingRef,
      },
    };
  }

  if (PENDING_STATUSES.has(tx.status)) return { state: "pending", linkId: details.linkId };
  return { state: "failed", linkId: details.linkId, status: tx.status };
}

export type LinkPaymentRow = SignedDetails & {
  reference: string;
  state: "success" | "pending" | "failed";
  /** Paystack's own status, e.g. success, abandoned, failed. */
  status: string;
  /** When it was paid, or when the checkout was started if unpaid. */
  date: string | null;
};

const EMAIL_QUERY = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Payments made through our links, newest first, read live from Paystack.
 * An email searches that customer's whole history; any other text matches
 * booking reference, client name, journey or Paystack reference among the
 * most recent transactions (up to maxPages × 100).
 */
export async function listLinkPayments({
  query = "",
  includeUnfinished = false,
  maxPages = 3,
}: {
  query?: string;
  includeUnfinished?: boolean;
  maxPages?: number;
} = {}): Promise<{ rows: LinkPaymentRow[]; truncated: boolean }> {
  const q = query.trim().toLowerCase();
  const byEmail = EMAIL_QUERY.test(q);
  let customer: number | undefined;
  if (byEmail) {
    const id = await findCustomerId(q);
    if (id === null) return { rows: [], truncated: false };
    customer = id;
  }

  const rows: LinkPaymentRow[] = [];
  let truncated = false;
  for (let page = 1; page <= maxPages; page++) {
    const list = await listTransactions({ customer, page, status: includeUnfinished ? undefined : "success" });
    for (const tx of list.transactions) {
      const details = readSignedDetails(tx);
      if ("rejected" in details) continue;
      const state = assessTransaction(tx).state;
      if (state === "rejected") continue;
      const haystack = [details.bookingRef, details.clientName, details.clientEmail, details.journey, tx.reference]
        .join(" ")
        .toLowerCase();
      if (q && !byEmail && !haystack.includes(q)) continue;
      rows.push({
        ...details,
        reference: tx.reference,
        state,
        status: tx.status,
        date: tx.paid_at ?? tx.created_at ?? tx.createdAt ?? null,
      });
    }
    if (page >= list.pageCount || list.transactions.length === 0) break;
    if (page === maxPages) truncated = true;
  }
  return { rows, truncated };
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
