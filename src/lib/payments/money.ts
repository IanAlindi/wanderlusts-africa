import type { Currency } from "./config";

/** Both USD and KES use 100 subunits (cents). */
const SUBUNITS: Record<Currency, number> = { USD: 100, KES: 100 };

/** Largest amount accepted for a single link, in major units. */
export const MAX_AMOUNT = 5_000_000;

/** Paystack's per-transaction minimums, in subunits (USD 2.00, KES 3.00). */
export const MIN_SUBUNITS: Record<Currency, number> = { USD: 200, KES: 300 };

/**
 * Parses a typed amount such as "12,500" or "4750.50" into integer subunits
 * without floating-point rounding. Returns null when the text isn't a valid
 * positive amount with at most two decimals.
 */
export function toSubunits(input: string, currency: Currency): number | null {
  const compact = input.replace(/\s/g, "");
  // Commas are accepted only as thousands separators (50,000 or 1,250,000.50), so a
  // decimal comma such as "50000,0" is rejected instead of silently becoming 500000.
  if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/.test(compact)) return null;
  const cleaned = compact.replace(/,/g, "");
  const match = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(cleaned);
  if (!match) return null;

  const whole = Number(match[1]);
  const fraction = Number((match[2] ?? "").padEnd(2, "0"));
  const factor = SUBUNITS[currency];
  const subunits = whole * factor + fraction;

  if (subunits <= 0 || whole > MAX_AMOUNT) return null;
  return subunits;
}

export function formatMoney(subunits: number, currency: Currency): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: subunits % SUBUNITS[currency] === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(subunits / SUBUNITS[currency]);
}

/** "2027-03-14" → "14 March 2027" */
export function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
