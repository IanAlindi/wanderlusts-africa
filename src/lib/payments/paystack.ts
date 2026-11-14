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
  created_at?: string;
  createdAt?: string;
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
  /**
   * Limits the checkout to these methods. Leave unset to offer everything ticked
   * in the dashboard: naming a method can switch on one that isn't ticked.
   */
  channels?: string[];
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
  const customerId = await findCustomerId(email);
  // No customer yet means no payment yet.
  if (customerId === null) return null;

  for (let page = 1; page <= 5; page++) {
    const list = await listTransactions({ customer: customerId, status: "success", page });
    const match = list.transactions.find(matches);
    if (match) return match;
    if (page >= list.pageCount || list.transactions.length === 0) break;
  }
  return null;
}

/** Paystack's customer id for an email, or null if Paystack has never seen it. */
export async function findCustomerId(email: string): Promise<number | null> {
  try {
    const customer = await paystack<{ id: number }>(`/customer/${encodeURIComponent(email)}`);
    return customer.data.id;
  } catch (err) {
    if (err instanceof PaystackApiError && (err.httpStatus === 404 || err.httpStatus === 400)) {
      return null;
    }
    throw err;
  }
}

/** One page of transactions, newest first. */
export async function listTransactions(params: {
  page?: number;
  perPage?: number;
  status?: "success" | "failed" | "abandoned";
  customer?: number;
}): Promise<{ transactions: PaystackTransaction[]; pageCount: number }> {
  const query = new URLSearchParams({
    perPage: String(params.perPage ?? 100),
    page: String(params.page ?? 1),
  });
  if (params.status) query.set("status", params.status);
  if (params.customer) query.set("customer", String(params.customer));
  const res = await paystack<PaystackTransaction[]>(`/transaction?${query}`);
  return { transactions: res.data ?? [], pageCount: res.meta?.pageCount ?? 1 };
}

const CURRENCY_CACHE_MS = 10 * 60 * 1000;
let currencyCache: { at: number; currencies: string[] } | null = null;

/**
 * Currencies this Paystack account can charge. Paystack keeps one balance per
 * enabled currency, so /balance lists them (e.g. ["KES"] until USD is switched
 * on). Cached for 10 minutes. Returns null if Paystack can't be reached, and
 * callers then allow every currency rather than block the team on a hiccup.
 */
export async function acceptedCurrencies(): Promise<string[] | null> {
  if (currencyCache && Date.now() - currencyCache.at < CURRENCY_CACHE_MS) return currencyCache.currencies;
  try {
    const res = await paystack<{ currency?: string }[]>("/balance");
    const currencies = (res.data ?? []).map((b) => b.currency).filter((c): c is string => typeof c === "string");
    if (currencies.length === 0) return null;
    currencyCache = { at: Date.now(), currencies };
    return currencies;
  } catch (err) {
    const detail = err instanceof PaystackApiError ? `Paystack ${err.httpStatus}` : err instanceof Error ? err.name : "unknown";
    console.warn(`[payments] could not read accepted currencies (${detail})`);
    return null;
  }
}

/** x-paystack-signature is an HMAC-SHA512 (hex) of the raw body, keyed with the secret key. */
export function isValidWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", getPaystackSecretKey()).update(rawBody, "utf8").digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
