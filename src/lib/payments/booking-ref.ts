/**
 * Booking references the Studio fills in for new bookings, e.g. WA-261115-K7QD:
 * the date (Nairobi) plus four characters, leaving out look-alikes (0/O, 1/I/L)
 * so they're easy to read out over the phone. Safe in browser and server code.
 */

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newBookingRef(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "00";
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `WA-${part("year")}${part("month")}${part("day")}-${suffix}`;
}
