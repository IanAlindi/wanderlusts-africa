import { isCurrency, isPaymentType } from "./config";
import { BOOKING_REF_PATTERN } from "./checkout";
import { expiryFor, newLinkId, type PaymentLink } from "./link-token";
import { formatMoney, isIsoDate, MIN_SUBUNITS, toSubunits } from "./money";

/** Raw text from the Studio form, echoed back so a rejected form keeps its values. */
export type LinkFormValues = {
  clientName: string;
  clientEmail: string;
  journey: string;
  summary: string;
  type: string;
  amount: string;
  currency: string;
  dueDate: string;
  bookingRef: string;
  note: string;
};

export type LinkFieldErrors = Partial<Record<keyof LinkFormValues, string>>;

export type LinkFormResult =
  | { ok: true; link: PaymentLink }
  | { ok: false; errors: LinkFieldErrors };

const FIELDS: (keyof LinkFormValues)[] = [
  "clientName",
  "clientEmail",
  "journey",
  "summary",
  "type",
  "amount",
  "currency",
  "dueDate",
  "bookingRef",
  "note",
];

const MAX_LENGTH = {
  clientName: 120,
  clientEmail: 254,
  journey: 120,
  summary: 400,
  note: 800,
} as const;

/** How far ahead a due date may be, to catch typos such as 2207. */
const MAX_YEARS_AHEAD = 3;

export function readLinkForm(formData: FormData): LinkFormValues {
  const values = {} as LinkFormValues;
  for (const name of FIELDS) {
    const raw = formData.get(name);
    values[name] = typeof raw === "string" ? raw : "";
  }
  return values;
}

/** Collapses line breaks and runs of spaces: these values go into email subjects. */
function singleLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function multiLine(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function validateLinkForm(values: LinkFormValues): LinkFormResult {
  const errors: LinkFieldErrors = {};

  const clientName = singleLine(values.clientName);
  if (!clientName) errors.clientName = "Enter the client's name.";
  else if (clientName.length > MAX_LENGTH.clientName) errors.clientName = "Keep the name under 120 characters.";

  const clientEmail = values.clientEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail) || clientEmail.length > MAX_LENGTH.clientEmail) {
    errors.clientEmail = "Enter a valid email address.";
  }

  const journey = singleLine(values.journey);
  if (!journey) errors.journey = "Enter the journey title.";
  else if (journey.length > MAX_LENGTH.journey) errors.journey = "Keep the title under 120 characters.";

  const summary = multiLine(values.summary);
  if (!summary) errors.summary = "Add a short trip summary.";
  else if (summary.length > MAX_LENGTH.summary) errors.summary = "Keep the summary under 400 characters.";

  const type = values.type;
  if (!isPaymentType(type)) errors.type = "Choose a payment type.";

  const currency = values.currency;
  if (!isCurrency(currency)) errors.currency = "Choose USD or KES.";

  let amount: number | null = null;
  if (isCurrency(currency)) {
    amount = toSubunits(values.amount, currency);
    if (amount === null) {
      errors.amount = "Enter an amount such as 4750 or 4,750.50 (commas for thousands, a dot for cents).";
    } else if (amount < MIN_SUBUNITS[currency]) {
      errors.amount = `Paystack's minimum is ${formatMoney(MIN_SUBUNITS[currency], currency)}.`;
    }
  }

  const dueDate = values.dueDate.trim();
  let expiresAt = 0;
  if (!isIsoDate(dueDate)) {
    errors.dueDate = "Choose a due date.";
  } else {
    expiresAt = expiryFor(dueDate);
    const maxYear = new Date().getUTCFullYear() + MAX_YEARS_AHEAD;
    if (expiresAt <= Date.now() / 1000) {
      errors.dueDate = "That date is more than 30 days ago, so the link would already have expired.";
    } else if (Number(dueDate.slice(0, 4)) > maxYear) {
      errors.dueDate = `Choose a date before ${maxYear + 1}.`;
    }
  }

  const bookingRef = values.bookingRef.trim().toUpperCase();
  if (!BOOKING_REF_PATTERN.test(bookingRef)) {
    errors.bookingRef = "Use letters, numbers, dashes and dots only, e.g. WA-2027-014.";
  }

  const note = multiLine(values.note);
  if (note.length > MAX_LENGTH.note) errors.note = "Keep the note under 800 characters.";

  if (Object.keys(errors).length > 0 || amount === null || !isPaymentType(type) || !isCurrency(currency)) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    link: {
      id: newLinkId(),
      clientName,
      clientEmail,
      journey,
      summary,
      type,
      amount,
      currency,
      dueDate,
      bookingRef,
      note,
      expiresAt,
    },
  };
}
