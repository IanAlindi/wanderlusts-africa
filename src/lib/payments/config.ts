/**
 * Payments configuration.
 *
 * Everything here runs on the server only. Secrets are read from environment
 * variables and are never sent to the browser or logged.
 */

export { CONTACT_EMAIL } from "./contact";

export const PAYMENTS_FROM_NAME = "The African Wanderlusts";

/** A link stays valid for this many days after its due date. */
export const LINK_GRACE_DAYS = 30;

/** Marks transactions created by payment links, so the webhook ignores anything else. */
export const PAYMENT_LINK_SOURCE = "wa-payment-link";

export const CURRENCIES = ["USD", "KES"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const PAYMENT_TYPES = {
  deposit: { label: "Deposit", code: "DEP" },
  balance: { label: "Balance", code: "BAL" },
  full: { label: "Full payment", code: "FULL" },
  instalment: { label: "Instalment", code: "INS" },
  additional: { label: "Additional payment", code: "ADD" },
} as const;
export type PaymentType = keyof typeof PAYMENT_TYPES;

/**
 * Safaricom caps one M-Pesa payment at KES 150,000 (in cents here). Above it,
 * the checkout offers card only, so a client can't pick a method that will fail.
 */
export const MPESA_MAX_KES_SUBUNITS = 150_000_00;

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (CURRENCIES as readonly string[]).includes(value);
}

export function isPaymentType(value: unknown): value is PaymentType {
  return typeof value === "string" && value in PAYMENT_TYPES;
}

/** The whole payments feature is switched off unless PAYMENTS_ENABLED is exactly "true". */
export function paymentsEnabled(): boolean {
  return process.env.PAYMENTS_ENABLED === "true";
}

export class PaymentsConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaymentsConfigError";
  }
}

/**
 * Returns the Paystack secret key, refusing to run with a live key unless
 * PAYSTACK_ALLOW_LIVE=true has been set deliberately.
 */
export function getPaystackSecretKey(): string {
  const key = (process.env.PAYSTACK_SECRET_KEY ?? "").trim();
  if (!key) {
    throw new PaymentsConfigError("PAYSTACK_SECRET_KEY is not set.");
  }
  if (key.startsWith("sk_live_")) {
    if (process.env.PAYSTACK_ALLOW_LIVE !== "true") {
      throw new PaymentsConfigError(
        "PAYSTACK_SECRET_KEY is a LIVE key. Payments refuse to run with a live key unless PAYSTACK_ALLOW_LIVE=true."
      );
    }
    return key;
  }
  if (!key.startsWith("sk_test_")) {
    throw new PaymentsConfigError(
      "PAYSTACK_SECRET_KEY doesn't look like a Paystack secret key (it should start with sk_test_)."
    );
  }
  return key;
}

export function isTestMode(): boolean {
  return !(process.env.PAYSTACK_SECRET_KEY ?? "").trim().startsWith("sk_live_");
}

/** Secret used to encrypt payment links and sign the Studio session. */
export function getLinkSecret(): string {
  const secret = (process.env.PAYMENT_LINK_SECRET ?? "").trim();
  if (secret.length < 32) {
    throw new PaymentsConfigError(
      "PAYMENT_LINK_SECRET is missing or too short (use a random 32-byte hex string)."
    );
  }
  return secret;
}

/**
 * The public origin used to build links and the Paystack callback URL.
 * PAYMENTS_BASE_URL wins (useful behind a tunnel). On Vercel production it is
 * the site's main domain (VERCEL_PROJECT_PRODUCTION_URL), so a link never
 * carries a protected *.vercel.app address even if the Studio was opened on
 * one. Otherwise the request's own host, so localhost and previews just work.
 */
export function resolveBaseUrl(requestHeaders: Headers): string {
  const override = (process.env.PAYMENTS_BASE_URL ?? "").trim().replace(/\/+$/, "");
  if (override) return override;

  const productionHost = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "").trim();
  if (process.env.VERCEL_ENV === "production" && productionHost) return `https://${productionHost}`;

  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const forwardedProto = requestHeaders.get("x-forwarded-proto");
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
  const proto = forwardedProto ?? (isLocal ? "http" : "https");
  return `${proto}://${host}`;
}
