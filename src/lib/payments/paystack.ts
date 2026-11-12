import { createHmac, timingSafeEqual } from "node:crypto";
import { getPaystackSecretKey } from "./config";

/**
 * Minimal Paystack client: plain fetch against https://api.paystack.co.
 * Only references are ever logged — never card or personal details.
 */

const API = "https://api.paystack.co";

export class PaystackApiError extends Error {
  constructor(
    message: string,
    readonly httpStatus: number
  ) {
    super(message);
    this.name = "PaystackApiError";
  }
}

type Envelope<T> = {
  status: boolean;
  message: string;
  data: T;
  meta?: { total?: number; page?: number; pageCount?: number };
};

export type PaystackTransaction = {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency: string;
  paid_at: string | null;
  gateway_response?: string | null;
  channel?: string | null;
  metadata: unknown;
  customer: { id: number; email: string; customer_code?: string };
};

async function paystack<T>(
  path: string,
  init: { method?: "GET" | "POST"; body?: unknown } = {}
): Promise<Envelope<T>> {
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${getPaystackSecretKey()}`,
      "Content-Type": "application/json",
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  let json: Envelope<T> | null = null;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    // Non-JSON error page.
  }

  if (!res.ok || !json || json.status !== true) {
    throw new PaystackApiError(json?.message ?? `Paystack request failed (${res.status})`, res.status);
  }
  return json;
}

export async function initializeTransaction(params: {
  email: string;
  amount: number;
  currency: string;
  reference: string;
  callback_url: string;
  metadata: Record<string, unknown>;
}) {
  // Paystack documents `amount` as a string in subunits and `metadata` as stringified JSON.
  const res = await paystack<{ authorization_url: string; access_code: string; reference: string }>(
    "/transaction/initialize",
    {
      method: "POST",
      body: { ...params, amount: String(params.amount), metadata: JSON.stringify(params.metadata) },
    }
  );
  return res.data;
}

export async function verifyTransaction(reference: string) {
  const res = await paystack<PaystackTransaction>(
    `/transaction/verify/${encodeURIComponent(reference)}`
  );
  return res.data;
}

/** Paystack may return metadata as an object or as a JSON string. */
export function readMetadata(metadata: unknown): Record<string, unknown> {
  if (metadata && typeof metadata === "object") return metadata as Record<string, unknown>;
  if (typeof metadata === "string") {
    try {
      const parsed = JSON.parse(metadata);
      if (parsed && typeof parsed === "object") return parsed as Record<string, unknown>;
    } catch {
      // ignore
    }
  }
  return {};
}

/**
 * Finds a successful transaction for a payment link without a database:
 * look up the customer by email, list their successful transactions, and
 * return the first one `matches` accepts (the caller checks metadata.link_id,
 * the metadata signature and the amount). Returns null when nothing matches.
 */
export async function findPaidTransaction(
  email: string,
  matches: (transaction: PaystackTransaction) => boolean
): Promise<PaystackTransaction | null> {
  let customerId: number;
  try {
    const customer = await paystack<{ id: number }>(`/customer/${encodeURIComponent(email)}`);
    customerId = customer.data.id;
  } catch (err) {
    // No customer yet means no payment yet.
    if (err instanceof PaystackApiError && (err.httpStatus === 404 || err.httpStatus === 400)) {
      return null;
    }
    throw err;
  }

  for (let page = 1; page <= 5; page++) {
    const list = await paystack<PaystackTransaction[]>(
      `/transaction?customer=${customerId}&status=success&perPage=100&page=${page}`
    );
    const match = list.data.find(matches);
    if (match) return match;
    const pageCount = list.meta?.pageCount ?? 1;
    if (page >= pageCount || list.data.length === 0) break;
  }
  return null;
}

/** x-paystack-signature is an HMAC-SHA512 (hex) of the raw body, keyed with the secret key. */
export function isValidWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", getPaystackSecretKey()).update(rawBody, "utf8").digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
