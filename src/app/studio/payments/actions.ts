"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  assessTransaction,
  currencyNotEnabledMessage,
  findPaidPayment,
  isCurrencyAccepted,
  REFERENCE_PATTERN,
} from "@/lib/payments/checkout";
import { PAYMENT_TYPES, PaymentsConfigError, resolveBaseUrl } from "@/lib/payments/config";
import {
  emailFailureMessage,
  sendPaymentLinkEmail,
  sendPaymentReceipt,
  type ConfirmedPayment,
} from "@/lib/payments/emails";
import { requirePaymentsEnabled } from "@/lib/payments/guard";
import {
  readLinkForm,
  validateLinkForm,
  type LinkFieldErrors,
  type LinkFormValues,
} from "@/lib/payments/link-form";
import {
  decodePaymentLink,
  encodePaymentLink,
  isLinkExpired,
  type PaymentLink,
} from "@/lib/payments/link-token";
import { formatDate, formatMoney } from "@/lib/payments/money";
import { PaystackApiError, verifyTransaction } from "@/lib/payments/paystack";
import {
  isStudioSignedIn,
  newSessionCookie,
  passcodeMatches,
  STUDIO_COOKIE,
} from "@/lib/payments/studio-auth";

/*
 * Server Actions are reachable by direct POST, so every action checks the
 * PAYMENTS_ENABLED gate and (except signIn) the Studio session itself.
 */

export type SignInState = { error?: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  requirePaymentsEnabled();
  const passcode = formData.get("passcode");

  let matches = false;
  try {
    matches = typeof passcode === "string" && passcodeMatches(passcode);
  } catch (err) {
    if (err instanceof PaymentsConfigError) return { error: err.message };
    throw err;
  }
  if (!matches) {
    // Slows down guessing. There is no store to count attempts in.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { error: "That passcode isn't right." };
  }

  const cookie = newSessionCookie();
  (await cookies()).set(cookie.name, cookie.value, cookie.options);
  redirect("/studio/payments");
}

export async function signOut(): Promise<void> {
  requirePaymentsEnabled();
  const expired = newSessionCookie();
  (await cookies()).set(STUDIO_COOKIE, "", { ...expired.options, maxAge: 0 });
  redirect("/studio/payments");
}

export type LinkPreview = {
  clientName: string;
  clientEmail: string;
  journey: string;
  payment: string;
  amount: string;
  dueDate: string;
  bookingRef: string;
  expires: string;
};

export type CreateLinkState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: LinkFieldErrors; values: LinkFormValues }
  | { status: "created"; url: string; token: string; preview: LinkPreview; values: LinkFormValues };

const SESSION_ENDED =
  "Your Studio session has ended (sessions last 12 hours). Open the Studio in a new tab and sign in, then come back here and press the button again. Nothing you typed is lost.";

export async function createLink(_prev: CreateLinkState, formData: FormData): Promise<CreateLinkState> {
  requirePaymentsEnabled();
  const values = readLinkForm(formData);
  if (!(await isStudioSignedIn())) {
    return { status: "error", message: SESSION_ENDED, errors: {}, values };
  }

  const result = validateLinkForm(values);
  if (!result.ok) {
    return { status: "error", message: "Please check the highlighted fields.", errors: result.errors, values };
  }

  const link = result.link;
  // Never hand the team a link the client couldn't pay.
  if (!(await isCurrencyAccepted(link.currency))) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      errors: { currency: currencyNotEnabledMessage(link.currency) },
      values,
    };
  }

  const token = encodePaymentLink(link);
  const url = `${resolveBaseUrl(await headers())}/pay/${token}`;
  console.info(`[payments] link created for booking ${link.bookingRef}`);

  return { status: "created", url, token, values, preview: previewOf(link) };
}

function previewOf(link: PaymentLink): LinkPreview {
  return {
    clientName: link.clientName,
    clientEmail: link.clientEmail,
    journey: link.journey,
    payment: PAYMENT_TYPES[link.type].label,
    amount: formatMoney(link.amount, link.currency),
    dueDate: formatDate(link.dueDate),
    bookingRef: link.bookingRef,
    expires: new Date(link.expiresAt * 1000).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Nairobi",
    }),
  };
}

function errorCode(err: unknown): string {
  if (err instanceof PaystackApiError) return `Paystack ${err.httpStatus}`;
  const code = (err as { code?: unknown })?.code;
  if (typeof code === "string") return code;
  return err instanceof Error ? err.name : "unknown";
}

function paidOnText(paidAt: string | null): string {
  if (!paidAt) return "";
  return new Date(paidAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Nairobi",
  });
}

export type EmailLinkState =
  | { status: "idle" }
  | { status: "sent"; to: string; reminder: boolean }
  | { status: "error"; message: string };

/**
 * Emails the link (or a reminder) to the address sealed inside the token, never
 * to one sent by the browser. Refuses when the link has already been paid.
 */
export async function emailLink(_prev: EmailLinkState, formData: FormData): Promise<EmailLinkState> {
  requirePaymentsEnabled();
  if (!(await isStudioSignedIn())) return { status: "error", message: SESSION_ENDED };

  const token = formData.get("token");
  const reminder = formData.get("kind") === "reminder";
  const decoded = typeof token === "string" ? decodePaymentLink(token) : null;
  if (!decoded?.ok) {
    return {
      status: "error",
      message:
        decoded?.reason === "expired"
          ? "That link has expired. Create a new one."
          : "That link is no longer valid. Create a new one.",
    };
  }
  const link = decoded.link;

  if (!(await isCurrencyAccepted(link.currency))) {
    return { status: "error", message: `Not sent. ${currencyNotEnabledMessage(link.currency)}` };
  }

  try {
    const paid = await findPaidPayment(link);
    if (paid) {
      return {
        status: "error",
        message: `Not sent: this link was already paid on ${paidOnText(paid.paidAt)} (reference ${paid.reference}).`,
      };
    }
  } catch (err) {
    console.error(`[payments] paid-status check failed for booking ${link.bookingRef} (${errorCode(err)})`);
    return { status: "error", message: "Couldn't check with Paystack whether this link is paid. Try again shortly." };
  }

  const url = `${resolveBaseUrl(await headers())}/pay/${token}`;
  try {
    await sendPaymentLinkEmail(link, url, { reminder });
  } catch (err) {
    console.error(`[payments] payment link email failed for booking ${link.bookingRef} (${errorCode(err)})`);
    return { status: "error", message: emailFailureMessage(err) };
  }
  console.info(`[payments] payment ${reminder ? "reminder" : "link"} emailed for booking ${link.bookingRef}`);
  return { status: "sent", to: link.clientEmail, reminder };
}

export type CheckLinkState =
  | { status: "idle" }
  | {
      status: "found";
      token: string;
      url: string;
      preview: LinkPreview;
      expired: boolean;
      paid: { amount: string; reference: string; paidOn: string } | null;
      /** Paystack couldn't be reached, so the paid status is unknown. */
      paidUnknown: boolean;
      /** Set when the link's currency isn't switched on in Paystack, so it can't be paid yet. */
      currencyProblem: string | null;
      /** The booking's details, to start its next payment without retyping them. */
      prefill: Partial<LinkFormValues>;
    }
  | { status: "error"; message: string };

/** Looks up a link the team has sent: its details and whether it has been paid. */
export async function checkLink(_prev: CheckLinkState, formData: FormData): Promise<CheckLinkState> {
  requirePaymentsEnabled();
  if (!(await isStudioSignedIn())) return { status: "error", message: SESSION_ENDED };

  const input = String(formData.get("link") ?? "").trim();
  const token = input.match(/\/pay\/([A-Za-z0-9_-]+)/)?.[1] ?? (/^[A-Za-z0-9_-]+$/.test(input) ? input : "");
  const decoded = token ? decodePaymentLink(token, { allowExpired: true }) : null;
  if (!decoded?.ok) {
    return { status: "error", message: "That isn't a valid payment link. Paste the whole link, starting with https://" };
  }
  const link = decoded.link;

  let paid: ConfirmedPayment | null = null;
  let paidUnknown = false;
  try {
    paid = await findPaidPayment(link);
  } catch (err) {
    paidUnknown = true;
    console.error(`[payments] paid-status check failed for booking ${link.bookingRef} (${errorCode(err)})`);
  }
  const currencyProblem = (await isCurrencyAccepted(link.currency)) ? null : currencyNotEnabledMessage(link.currency);

  return {
    currencyProblem,
    prefill: {
      clientName: link.clientName,
      clientEmail: link.clientEmail,
      journey: link.journey,
      summary: link.summary,
      currency: link.currency,
      bookingRef: link.bookingRef,
      type: link.type,
    },
    status: "found",
    token,
    url: `${resolveBaseUrl(await headers())}/pay/${token}`,
    preview: previewOf(link),
    expired: isLinkExpired(link),
    paid: paid
      ? { amount: formatMoney(paid.amount, paid.currency), reference: paid.reference, paidOn: paidOnText(paid.paidAt) }
      : null,
    paidUnknown,
  };
}

export type ResendReceiptState =
  | { status: "idle" }
  | { status: "sent"; to: string }
  | { status: "error"; message: string };

/** Sends the client receipt again for a confirmed payment, re-verified with Paystack first. */
export async function resendReceipt(_prev: ResendReceiptState, formData: FormData): Promise<ResendReceiptState> {
  requirePaymentsEnabled();
  if (!(await isStudioSignedIn())) return { status: "error", message: SESSION_ENDED };

  const reference = String(formData.get("reference") ?? "");
  if (!REFERENCE_PATTERN.test(reference)) return { status: "error", message: "That payment reference isn't valid." };

  try {
    const assessment = assessTransaction(await verifyTransaction(reference));
    if (assessment.state !== "success") {
      return { status: "error", message: "Paystack doesn't show this as a completed payment, so no receipt was sent." };
    }
    await sendPaymentReceipt(assessment.payment, { attempts: 2 });
    console.info(`[payments] receipt resent for ${reference}`);
    return { status: "sent", to: assessment.payment.clientEmail };
  } catch (err) {
    console.error(`[payments] receipt resend failed for ${reference} (${errorCode(err)})`);
    return {
      status: "error",
      message: err instanceof PaystackApiError ? "Paystack couldn't be reached. Try again shortly." : emailFailureMessage(err),
    };
  }
}
