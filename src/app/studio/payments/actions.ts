"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { PAYMENT_TYPES, PaymentsConfigError, resolveBaseUrl } from "@/lib/payments/config";
import { sendPaymentLinkEmail } from "@/lib/payments/emails";
import { requirePaymentsEnabled } from "@/lib/payments/guard";
import {
  readLinkForm,
  validateLinkForm,
  type LinkFieldErrors,
  type LinkFormValues,
} from "@/lib/payments/link-form";
import { decodePaymentLink, encodePaymentLink } from "@/lib/payments/link-token";
import { formatDate, formatMoney } from "@/lib/payments/money";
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

const SESSION_ENDED = "Your Studio session has ended. Refresh the page and sign in again.";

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
  const token = encodePaymentLink(link);
  const url = `${resolveBaseUrl(await headers())}/pay/${token}`;
  console.info(`[payments] link created for booking ${link.bookingRef}`);

  return {
    status: "created",
    url,
    token,
    values,
    preview: {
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
    },
  };
}

export type EmailLinkState =
  | { status: "idle" }
  | { status: "sent"; to: string }
  | { status: "error"; message: string };

/** Emails the link to the address sealed inside the token, never to one sent by the browser. */
export async function emailLink(_prev: EmailLinkState, formData: FormData): Promise<EmailLinkState> {
  requirePaymentsEnabled();
  if (!(await isStudioSignedIn())) return { status: "error", message: SESSION_ENDED };

  const token = formData.get("token");
  const decoded = typeof token === "string" ? decodePaymentLink(token) : null;
  if (!decoded?.ok) return { status: "error", message: "That link is no longer valid. Create a new one." };

  const url = `${resolveBaseUrl(await headers())}/pay/${token}`;
  try {
    await sendPaymentLinkEmail(decoded.link, url);
  } catch (err) {
    const code = (err as { code?: string })?.code ?? (err instanceof Error ? err.name : "unknown");
    console.error(`[payments] payment link email failed for booking ${decoded.link.bookingRef} (${code})`);
    return { status: "error", message: "The email couldn't be sent. Check the email settings and try again." };
  }
  console.info(`[payments] payment link emailed for booking ${decoded.link.bookingRef}`);
  return { status: "sent", to: decoded.link.clientEmail };
}
