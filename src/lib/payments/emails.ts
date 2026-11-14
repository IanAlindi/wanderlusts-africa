import nodemailer, { type SendMailOptions, type Transporter } from "nodemailer";
import {
  BRONZE,
  escapeHtml,
  HAIRLINE,
  INK,
  PAPER,
  SAND,
  SANS,
  SERIF,
} from "@/lib/mailer";
import { CONTACT_EMAIL, isTestMode, PAYMENT_TYPES, PAYMENTS_FROM_NAME, type Currency, type PaymentType } from "./config";
import type { PaymentLink } from "./link-token";
import { formatDate, formatMoney } from "./money";

type Row = [label: string, value: string];

let paymentsTransporter: Transporter | null = null;

/**
 * Same mail server and account as the enquiry forms, but with timeouts, so a
 * slow or unreachable server fails within seconds instead of leaving a payment
 * step hanging.
 */
function transporter(): Transporter {
  if (!paymentsTransporter) {
    paymentsTransporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT ?? 587),
      secure: false, // STARTTLS on port 587
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD },
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 20_000,
    });
  }
  return paymentsTransporter;
}

/** A refused login, a rejected address or a 5xx reply won't succeed on a retry. */
function isPermanent(err: unknown): boolean {
  const { code, responseCode } = (err ?? {}) as { code?: unknown; responseCode?: unknown };
  return code === "EAUTH" || code === "EENVELOPE" || (typeof responseCode === "number" && responseCode >= 500);
}

/** Sends, retrying passing problems (timeouts, dropped connections) with a short pause. */
async function deliver(mail: SendMailOptions, attempts: number): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    try {
      await transporter().sendMail(mail);
      return;
    } catch (err) {
      if (attempt >= attempts || isPermanent(err)) throw err;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}

/** Plain-English reason for the Studio when an email can't be sent. */
export function emailFailureMessage(err: unknown): string {
  const code = (err as { code?: unknown })?.code;
  if (code === "EAUTH") {
    return "The email account refused to sign in. Check the email settings (EMAIL_USER and EMAIL_PASSWORD).";
  }
  if (code === "EENVELOPE") return "The email server rejected the address. Check the client's email for typos.";
  if (code === "ETIMEDOUT" || code === "ECONNECTION" || code === "ESOCKET" || code === "EDNS") {
    return "The email server didn't respond. Wait a minute, check your team inbox for the copy, then try again.";
  }
  return "The email couldn't be sent. Check the email settings and try again.";
}

function brandedEmail({
  preheader,
  eyebrow,
  title,
  subtitle,
  paragraphs,
  rows,
  cta,
  aside,
  footer,
}: {
  preheader: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  paragraphs: string[];
  rows: Row[];
  cta?: { label: string; href: string };
  aside?: string;
  footer: string;
}): string {
  const rowsHtml = rows
    .filter(([, value]) => value.trim().length > 0)
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:14px 28px 14px 0;border-top:1px solid ${HAIRLINE};font-family:${SANS};font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:${BRONZE};white-space:nowrap;vertical-align:top;width:38%;">${escapeHtml(label)}</td>
          <td style="padding:14px 0;border-top:1px solid ${HAIRLINE};font-family:${SERIF};font-size:16px;line-height:1.5;color:${INK};vertical-align:top;word-break:break-word;overflow-wrap:anywhere;">${escapeHtml(value).replace(/\n/g, "<br/>")}</td>
        </tr>`
    )
    .join("");

  const paragraphsHtml = paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-family:${SERIF};font-size:17px;line-height:1.7;color:${INK};word-break:break-word;overflow-wrap:anywhere;">${p}</p>`
    )
    .join("");

  const ctaHtml = cta
    ? `
      <tr>
        <td style="padding:6px 44px 36px;">
          <a href="${escapeHtml(cta.href)}" style="display:inline-block;background:${INK};color:${PAPER};font-family:${SANS};font-size:11px;font-weight:600;letter-spacing:0.25em;text-transform:uppercase;text-decoration:none;padding:18px 34px;">${escapeHtml(cta.label)} &rarr;</a>
        </td>
      </tr>`
    : "";

  const asideHtml = aside
    ? `
      <tr>
        <td style="padding:0 44px 36px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${SAND};border-radius:2px;">
            <tr>
              <td style="padding:20px 24px;font-family:${SANS};font-size:13px;line-height:1.6;color:${INK};">${aside}</td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  return `<!doctype html>
<html>
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:${PAPER};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAPER};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;width:100%;background:#ffffff;border:1px solid ${HAIRLINE};">
          <tr>
            <td style="background:${INK};padding:40px 44px;">
              <div style="font-family:${SANS};font-size:10px;letter-spacing:0.34em;text-transform:uppercase;color:${BRONZE};">${escapeHtml(eyebrow)}</div>
              <div style="font-family:${SERIF};font-size:30px;line-height:1.25;color:${PAPER};padding-top:16px;">${escapeHtml(title)}</div>
              ${subtitle ? `<div style="font-family:${SERIF};font-size:17px;font-style:italic;color:rgba(250,248,244,0.55);padding-top:8px;">${escapeHtml(subtitle)}</div>` : ""}
            </td>
          </tr>
          <tr>
            <td style="padding:34px 44px 10px;">${paragraphsHtml}</td>
          </tr>
          <tr>
            <td style="padding:8px 44px 30px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rowsHtml}</table>
            </td>
          </tr>
          ${ctaHtml}
          ${asideHtml}
          <tr>
            <td style="background:${PAPER};border-top:1px solid ${HAIRLINE};padding:24px 44px;font-family:${SANS};font-size:11px;line-height:1.7;color:rgba(26,26,26,0.45);">${footer}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function plainText(title: string, paragraphs: string[], rows: Row[], extra: string[] = []): string {
  const strip = (s: string) =>
    s
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&");
  return [
    title,
    "",
    ...paragraphs.map(strip),
    "",
    ...rows.filter(([, v]) => v.trim()).map(([l, v]) => `${l}: ${v}`),
    ...(extra.length ? ["", ...extra] : []),
  ].join("\n");
}

function from() {
  return `"${PAYMENTS_FROM_NAME}" <${process.env.EMAIL_USER}>`;
}

function testPrefix() {
  return isTestMode() ? "[TEST] " : "";
}

const FOOTER = `The African Wanderlusts &nbsp;·&nbsp; <a href="mailto:${CONTACT_EMAIL}" style="color:${BRONZE};text-decoration:none;">${CONTACT_EMAIL}</a>`;

/**
 * 1. The private payment link, sent to the client from the Studio, either as
 * the first request or as a reminder. A copy goes to EMAIL_TO (Bcc) so the
 * team's inbox keeps a record of every link sent.
 */
export async function sendPaymentLinkEmail(
  link: PaymentLink,
  url: string,
  { reminder = false }: { reminder?: boolean } = {}
) {
  const type = PAYMENT_TYPES[link.type].label;
  const amount = formatMoney(link.amount, link.currency);
  const due = formatDate(link.dueDate);
  const journey = `<em>${escapeHtml(link.journey)}</em>`;

  const paragraphs = [
    `Dear ${escapeHtml(link.clientName)},`,
    reminder
      ? `A gentle reminder that your ${escapeHtml(type.toLowerCase())} for ${journey} is due by ${escapeHtml(due)}. You can settle it at any time through our secure payment page.`
      : `Thank you for travelling with us. Your ${escapeHtml(type.toLowerCase())} for ${journey} is now ready to be settled through our secure payment page.`,
    ...(link.note ? [escapeHtml(link.note).replace(/\n/g, "<br/>")] : []),
  ];
  const rows: Row[] = [
    ["Journey", link.journey],
    ["Payment", type],
    ["Amount", amount],
    ["Due by", due],
    ["Booking reference", link.bookingRef],
  ];

  const teamCopy = process.env.EMAIL_TO;
  await deliver({
    from: from(),
    to: link.clientEmail,
    bcc: teamCopy && teamCopy.toLowerCase() !== link.clientEmail.toLowerCase() ? teamCopy : undefined,
    replyTo: process.env.EMAIL_TO || CONTACT_EMAIL,
    subject: `${testPrefix()}${reminder ? "Reminder: your" : "Your"} ${type.toLowerCase()} for ${link.journey}`,
    html: brandedEmail({
      preheader: `${type} of ${amount} due by ${due}`,
      eyebrow: reminder ? "A gentle reminder" : "The African Wanderlusts",
      title: `Your ${type.toLowerCase()}`,
      subtitle: link.journey,
      paragraphs,
      rows,
      // "View and pay": the email opens the payment page; its own "Pay securely" button opens Paystack.
      cta: { label: "View and pay", href: url },
      aside: `Payments are processed securely by Paystack. If you have any questions, simply reply to this email.`,
      footer: FOOTER,
    }),
    text: plainText(`Your ${type.toLowerCase()} — ${link.journey}`, paragraphs, rows, [
      `View and pay: ${url}`,
      "Payments are processed securely by Paystack.",
    ]),
  }, 2);
}

export type ConfirmedPayment = {
  reference: string;
  amount: number;
  currency: Currency;
  paidAt: string | null;
  channel: string | null;
  clientEmail: string;
  clientName: string;
  journey: string;
  type: PaymentType;
  bookingRef: string;
};

function paidOn(paidAt: string | null) {
  const date = paidAt ? new Date(paidAt) : new Date();
  return date.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Nairobi" });
}

/** 2. Receipt to the client after a confirmed payment. Retried up to `attempts` times. */
export async function sendPaymentReceipt(p: ConfirmedPayment, { attempts = 3 }: { attempts?: number } = {}) {
  const type = PAYMENT_TYPES[p.type].label;
  const amount = formatMoney(p.amount, p.currency);

  const paragraphs = [
    `Dear ${escapeHtml(p.clientName)},`,
    `Thank you — we have received your ${escapeHtml(type.toLowerCase())} for <em>${escapeHtml(p.journey)}</em>. Please keep this email as your receipt.`,
  ];
  const rows: Row[] = [
    ["Journey", p.journey],
    ["Payment", type],
    ["Amount paid", amount],
    ["Paid on", `${paidOn(p.paidAt)} (Nairobi)`],
    ["Booking reference", p.bookingRef],
    ["Payment reference", p.reference],
  ];

  await deliver({
    from: from(),
    to: p.clientEmail,
    replyTo: process.env.EMAIL_TO || CONTACT_EMAIL,
    subject: `${testPrefix()}Payment received — ${p.journey}`,
    html: brandedEmail({
      preheader: `${amount} received with thanks`,
      eyebrow: "Payment receipt",
      title: "Payment received",
      subtitle: p.journey,
      paragraphs,
      rows,
      aside: `Your planner will be in touch with the next steps for your journey. If anything here looks wrong, reply to this email.`,
      footer: FOOTER,
    }),
    text: plainText(`Payment received — ${p.journey}`, paragraphs, rows),
  }, attempts);
}

/**
 * 3. Internal notification to EMAIL_TO. When the client's receipt couldn't be
 * sent, it says so in the subject and body, so the team can resend it.
 */
export async function sendPaymentNotification(
  p: ConfirmedPayment,
  { receiptFailed = false, attempts = 2 }: { receiptFailed?: boolean; attempts?: number } = {}
) {
  const type = PAYMENT_TYPES[p.type].label;
  const amount = formatMoney(p.amount, p.currency);

  const paragraphs = [
    `A ${escapeHtml(type.toLowerCase())} has been paid through a private payment link and confirmed with Paystack.`,
  ];
  const rows: Row[] = [
    ["Client", p.clientName],
    ["Client email", p.clientEmail],
    ["Journey", p.journey],
    ["Payment", type],
    ["Amount", amount],
    ["Paid on", `${paidOn(p.paidAt)} (Nairobi)`],
    ["Channel", p.channel ?? ""],
    ["Booking reference", p.bookingRef],
    ["Paystack reference", p.reference],
  ];

  const receiptWarning = receiptFailed
    ? `<strong>The receipt email to the client could not be sent.</strong> In the Payments Studio, open Payments and press Resend receipt for ${escapeHtml(p.reference)}.`
    : "";
  const testNote = isTestMode() ? "This was a Paystack TEST payment. No real money moved." : "";

  await deliver({
    from: from(),
    to: process.env.EMAIL_TO,
    replyTo: p.clientEmail,
    subject: `${testPrefix()}Payment received — ${p.bookingRef} ${type} — ${amount}${receiptFailed ? " — receipt NOT sent" : ""}`,
    html: brandedEmail({
      preheader: `${p.clientName} paid ${amount}`,
      eyebrow: isTestMode() ? "Payment received · Test mode" : "Payment received",
      title: `${type} paid`,
      subtitle: `from ${p.clientName}`,
      paragraphs,
      rows,
      aside: [receiptWarning, testNote].filter(Boolean).join("<br/><br/>") || undefined,
      footer: "Sent from theafricanwanderlusts.com &nbsp;·&nbsp; Held in confidence",
    }),
    text: plainText(`${type} paid — ${p.clientName}`, paragraphs, rows, [
      ...(receiptFailed ? ["The receipt email to the client could not be sent. Use Resend receipt in the Payments Studio."] : []),
      ...(testNote ? [testNote] : []),
    ]),
  }, attempts);
}
