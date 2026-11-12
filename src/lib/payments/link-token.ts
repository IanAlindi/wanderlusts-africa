import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import {
  getLinkSecret,
  isCurrency,
  isPaymentType,
  LINK_GRACE_DAYS,
  type Currency,
  type PaymentType,
} from "./config";
import { isIsoDate } from "./money";

/**
 * A private payment link carries everything the pay page needs, encrypted and
 * authenticated with AES-256-GCM. Nobody can read or change it without
 * PAYMENT_LINK_SECRET, so the amount in the URL can't be tampered with.
 */
export type PaymentLink = {
  id: string;
  clientName: string;
  clientEmail: string;
  journey: string;
  summary: string;
  type: PaymentType;
  /** Amount in subunits (cents). */
  amount: number;
  currency: Currency;
  /** Due date, YYYY-MM-DD. */
  dueDate: string;
  bookingRef: string;
  note: string;
  /** Unix seconds after which the link stops working. */
  expiresAt: number;
};

const VERSION = 1;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const AAD = Buffer.from("wanderlusts-payment-link-v1");

function key(): Buffer {
  return Buffer.from(
    hkdfSync(
      "sha256",
      Buffer.from(getLinkSecret(), "utf8"),
      Buffer.from("wanderlusts-payments"),
      Buffer.from("payment-link-token"),
      32
    )
  );
}

export function newLinkId(): string {
  return randomBytes(9).toString("base64url");
}

/** Last moment the link works: the end of (due date + grace days), Nairobi time. */
export function expiryFor(dueDate: string): number {
  const [y, m, d] = dueDate.split("-").map(Number);
  // 23:59:59 in Nairobi (UTC+3) is 20:59:59 UTC.
  return Math.floor(Date.UTC(y, m - 1, d + LINK_GRACE_DAYS, 20, 59, 59) / 1000);
}

type Compact = {
  v: number;
  i: string;
  n: string;
  e: string;
  j: string;
  s: string;
  t: string;
  a: number;
  c: string;
  d: string;
  r: string;
  o: string;
  x: number;
};

export function encodePaymentLink(link: PaymentLink): string {
  const compact: Compact = {
    v: VERSION,
    i: link.id,
    n: link.clientName,
    e: link.clientEmail,
    j: link.journey,
    s: link.summary,
    t: link.type,
    a: link.amount,
    c: link.currency,
    d: link.dueDate,
    r: link.bookingRef,
    o: link.note,
    x: link.expiresAt,
  };
  const plaintext = deflateRawSync(Buffer.from(JSON.stringify(compact), "utf8"));
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([Buffer.from([VERSION]), iv, tag, ciphertext]).toString("base64url");
}

export type DecodeResult =
  | { ok: true; link: PaymentLink }
  | { ok: false; reason: "invalid" | "expired" };

export function isLinkExpired(link: PaymentLink): boolean {
  return Date.now() / 1000 > link.expiresAt;
}

/**
 * Decrypts and checks a link token. Expired links are reported as expired
 * unless `allowExpired` is set (used to show "payment received" on a link that
 * was paid before it expired); callers that allow them must check isLinkExpired.
 */
export function decodePaymentLink(
  token: string,
  { allowExpired = false }: { allowExpired?: boolean } = {}
): DecodeResult {
  if (typeof token !== "string" || token.length < 40 || token.length > 4000) {
    return { ok: false, reason: "invalid" };
  }
  if (!/^[A-Za-z0-9_-]+$/.test(token)) return { ok: false, reason: "invalid" };

  // Derived outside the try so a missing secret surfaces as a config error,
  // not as a misleading "invalid link".
  const secretKey = key();

  let compact: Compact;
  try {
    const raw = Buffer.from(token, "base64url");
    if (raw[0] !== VERSION || raw.length <= 1 + IV_BYTES + TAG_BYTES) {
      return { ok: false, reason: "invalid" };
    }
    const iv = raw.subarray(1, 1 + IV_BYTES);
    const tag = raw.subarray(1 + IV_BYTES, 1 + IV_BYTES + TAG_BYTES);
    const ciphertext = raw.subarray(1 + IV_BYTES + TAG_BYTES);
    const decipher = createDecipheriv("aes-256-gcm", secretKey, iv);
    decipher.setAAD(AAD);
    decipher.setAuthTag(tag);
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    compact = JSON.parse(inflateRawSync(plaintext).toString("utf8"));
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (
    compact?.v !== VERSION ||
    typeof compact.i !== "string" ||
    typeof compact.n !== "string" ||
    typeof compact.e !== "string" ||
    typeof compact.j !== "string" ||
    typeof compact.s !== "string" ||
    !isPaymentType(compact.t) ||
    !Number.isSafeInteger(compact.a) ||
    compact.a <= 0 ||
    !isCurrency(compact.c) ||
    typeof compact.d !== "string" ||
    !isIsoDate(compact.d) ||
    typeof compact.r !== "string" ||
    typeof compact.o !== "string" ||
    !Number.isSafeInteger(compact.x)
  ) {
    return { ok: false, reason: "invalid" };
  }

  if (!allowExpired && Date.now() / 1000 > compact.x) return { ok: false, reason: "expired" };

  return {
    ok: true,
    link: {
      id: compact.i,
      clientName: compact.n,
      clientEmail: compact.e,
      journey: compact.j,
      summary: compact.s,
      type: compact.t,
      amount: compact.a,
      currency: compact.c,
      dueDate: compact.d,
      bookingRef: compact.r,
      note: compact.o,
      expiresAt: compact.x,
    },
  };
}
