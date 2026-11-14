"use client";

import { useActionState, useRef, useState } from "react";
import {
  checkLink,
  createLink,
  emailLink,
  resendReceipt,
  signIn,
  type CheckLinkState,
  type CreateLinkState,
  type EmailLinkState,
  type LinkPreview,
  type ResendReceiptState,
  type SignInState,
} from "@/app/studio/payments/actions";
import { newBookingRef } from "@/lib/payments/booking-ref";
import type { Currency } from "@/lib/payments/config";
import type { LinkFieldErrors, LinkFormValues } from "@/lib/payments/link-form";
import { formatMoney, toSubunits } from "@/lib/payments/money";
import { area, card, errorText, field, label, primaryButton, secondaryButton } from "./styles";

// Local check so the server-only config module stays out of the browser bundle.
const isCurrency = (value: string): value is Currency => value === "USD" || value === "KES";

/* ─────────────────────────────── Sign in ─────────────────────────────── */

export function PasscodeForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});

  return (
    <form action={action} className={`${card} mx-auto flex w-full max-w-md flex-col gap-7`}>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl tracking-tight text-[#1a1a1a]">Payments Studio</h1>
        <p className="text-sm leading-relaxed text-[#1a1a1a]/55">
          Enter the Studio passcode to create private payment links.
        </p>
      </div>
      <div>
        <label className={label} htmlFor="studio-passcode">
          Passcode
        </label>
        <input
          id="studio-passcode"
          name="passcode"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "studio-passcode-error" : undefined}
          className={field}
        />
        {state.error && (
          <p id="studio-passcode-error" role="alert" className={errorText}>
            {state.error}
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Checking…" : "Enter the Studio"}
      </button>
    </form>
  );
}

/* ───────────────────────────── Create a link ───────────────────────────── */

const INITIAL_LINK_STATE: CreateLinkState = { status: "idle" };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={errorText}>
      {message}
    </p>
  );
}

function errorProps(name: keyof LinkFormValues, errors: LinkFieldErrors) {
  return errors[name]
    ? { "aria-invalid": true as const, "aria-describedby": `studio-${name}-error` }
    : {};
}

/** Major units as typed text, e.g. 1500000 subunits → "15000", 475050 → "4750.50". */
function toAmountText(subunits: number): string {
  const whole = Math.floor(subunits / 100);
  const cents = subunits % 100;
  return cents ? `${whole}.${String(cents).padStart(2, "0")}` : String(whole);
}

/** Live "Client pays" line under the amount, so a typo like an extra zero stands out. */
function AmountPreview({ amount, currency }: { amount: string; currency: string }) {
  if (!amount.trim()) return null;
  const subunits = isCurrency(currency) ? toSubunits(amount, currency) : null;
  return (
    <p aria-live="polite" className="text-[14px] text-[#1a1a1a]/70 sm:col-span-2">
      {subunits === null || !isCurrency(currency) ? (
        <span className="text-[#9b3b2f]">That amount isn&apos;t valid yet. Use commas for thousands and a dot for cents.</span>
      ) : (
        <>
          Client pays: <strong className="font-serif text-[18px] text-[#1a1a1a]">{formatMoney(subunits, currency)}</strong>
        </>
      )}
    </p>
  );
}

/** Works out a deposit (or any share) from the trip total and fills in the amount. */
function DepositCalculator({ currency, onUse }: { currency: string; onUse: (amount: string) => void }) {
  const [open, setOpen] = useState(false);
  const [total, setTotal] = useState("");
  const [percent, setPercent] = useState("30");

  const totalSubunits = isCurrency(currency) ? toSubunits(total, currency) : null;
  const pct = Number(percent);
  const share =
    totalSubunits !== null && pct > 0 && pct <= 100 ? Math.round((totalSubunits * pct) / 100) : null;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="justify-self-start text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8c734b] underline-offset-4 hover:underline sm:col-span-2"
      >
        Work out from the trip total
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-4 border border-dashed border-[#8c734b]/40 bg-[#f2ece1]/50 p-5 sm:col-span-2">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_140px]">
        <div>
          <label className={label} htmlFor="studio-trip-total">
            Trip total ({isCurrency(currency) ? currency : "—"})
          </label>
          <input id="studio-trip-total" type="text" inputMode="decimal" placeholder="48,000" value={total}
            onChange={(e) => setTotal(e.currentTarget.value)} className={field} />
        </div>
        <div>
          <label className={label} htmlFor="studio-trip-percent">Percent</label>
          <input id="studio-trip-percent" type="number" min={1} max={100} value={percent}
            onChange={(e) => setPercent(e.currentTarget.value)} className={field} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-[14px] text-[#1a1a1a]/70">
          {share !== null && isCurrency(currency) ? (
            <>
              {pct}% = <strong className="font-serif text-[18px] text-[#1a1a1a]">{formatMoney(share, currency)}</strong>
              {pct < 100 && totalSubunits !== null && (
                <span className="text-[#1a1a1a]/50"> · leaves {formatMoney(totalSubunits - share, currency)} to pay later</span>
              )}
            </>
          ) : (
            "Enter the trip total and a percentage."
          )}
        </p>
        <button type="button" disabled={share === null} onClick={() => share !== null && onUse(toAmountText(share))}
          className={secondaryButton}>
          Use this amount
        </button>
        <button type="button" onClick={() => setOpen(false)}
          className="text-[12px] text-[#1a1a1a]/50 underline-offset-4 hover:underline">
          Close
        </button>
      </div>
    </div>
  );
}

const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
  { value: "USD", label: "USD — US dollars" },
  { value: "KES", label: "KES — Kenyan shillings" },
];

/** Common misspellings of big email providers' domains. Exact matches only. */
const DOMAIN_TYPOS: Record<string, string> = {
  "gmail.con": "gmail.com", "gmail.co": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com",
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com",
  "gmaill.com": "gmail.com", "yahoo.con": "yahoo.com", "yahoo.cm": "yahoo.com", "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com", "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmal.com": "hotmail.com",
  "hotmail.con": "hotmail.com", "hotmail.co": "hotmail.com", "outlok.com": "outlook.com", "outloo.com": "outlook.com",
  "outlook.con": "outlook.com", "outlook.co": "outlook.com", "iclod.com": "icloud.com", "icould.com": "icloud.com",
  "icloud.con": "icloud.com",
};

/** "jane@gmial.com" → "jane@gmail.com"; null when nothing looks misspelt. */
function suggestEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const fix = DOMAIN_TYPOS[email.slice(at + 1)];
  return fix ? `${email.slice(0, at)}@${fix}` : null;
}

/** What the next payment on a booking usually is: a deposit is followed by the balance. */
const NEXT_TYPE: Record<string, string> = { deposit: "balance", instalment: "instalment" };

/** Same client, journey, currency and booking reference; amount, due date and note left for the team. */
function nextPaymentPrefill(v: Partial<LinkFormValues>): Partial<LinkFormValues> {
  return {
    clientName: v.clientName,
    clientEmail: v.clientEmail,
    journey: v.journey,
    summary: v.summary,
    currency: v.currency,
    bookingRef: v.bookingRef,
    type: NEXT_TYPE[v.type ?? ""] ?? "additional",
  };
}

/**
 * The create form plus what comes after it: "New booking" starts afresh with a
 * new reference; "Next payment for this booking" refills the form for the same
 * booking. Bumping the key remounts the form cleanly.
 */
function LinkComposer({ acceptedCurrencies, initial }: { acceptedCurrencies: string[]; initial: Partial<LinkFormValues> }) {
  const [form, setForm] = useState({ round: 0, prefill: initial });
  const restart = (prefill: Partial<LinkFormValues>) => {
    setForm((current) => ({ round: current.round + 1, prefill }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <LinkStudioForm
      key={form.round}
      acceptedCurrencies={acceptedCurrencies}
      prefill={form.prefill}
      onStartOver={() => restart({ bookingRef: newBookingRef() })}
      onNextPayment={(values) => restart(nextPaymentPrefill(values))}
    />
  );
}

export function PaymentLinkStudio({ acceptedCurrencies, suggestedRef }: { acceptedCurrencies: string[]; suggestedRef: string }) {
  return <LinkComposer acceptedCurrencies={acceptedCurrencies} initial={{ bookingRef: suggestedRef }} />;
}

function LinkStudioForm({
  acceptedCurrencies,
  prefill,
  onStartOver,
  onNextPayment,
}: {
  acceptedCurrencies: string[];
  prefill: Partial<LinkFormValues>;
  onStartOver: () => void;
  onNextPayment: (values: Partial<LinkFormValues>) => void;
}) {
  const [state, action, pending] = useActionState(createLink, INITIAL_LINK_STATE);
  const values: Partial<LinkFormValues> = state.status === "idle" ? prefill : state.values;
  const followUp = Boolean(prefill.clientName);
  const errors: LinkFieldErrors = state.status === "error" ? state.errors : {};
  // USD first when Paystack accepts it; otherwise the first currency it does accept.
  const usable = CURRENCY_OPTIONS.filter((o) => acceptedCurrencies.includes(o.value));
  const unusable = CURRENCY_OPTIONS.filter((o) => !acceptedCurrencies.includes(o.value));
  const defaultCurrency = usable[0]?.value ?? "USD";
  const [amountText, setAmountText] = useState("");
  const [currencyText, setCurrencyText] = useState<string>(values.currency ?? defaultCurrency);
  const amountInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const [emailText, setEmailText] = useState("");
  const emailSuggestion = suggestEmail(emailText || values.clientEmail || "");

  const applyEmailSuggestion = () => {
    if (!emailSuggestion) return;
    if (emailInput.current) emailInput.current.value = emailSuggestion;
    setEmailText(emailSuggestion);
  };

  const applyCalculatedAmount = (amount: string) => {
    if (amountInput.current) amountInput.current.value = amount;
    setAmountText(amount);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[minmax(0,1fr)_460px]">
      <form action={action} noValidate className={`${card} flex flex-col gap-8`}>
        <div className="flex items-center gap-5 border-b border-[#1a1a1a]/8 pb-6">
          <span className="font-serif text-4xl leading-none text-[#8c734b]/35">01</span>
          <span className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#1a1a1a] [overflow-wrap:anywhere]">
            {followUp ? `Next payment · ${prefill.bookingRef}` : "New payment link"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="studio-clientName">Client name</label>
            <input id="studio-clientName" name="clientName" type="text" required placeholder="Mr and Mrs Okafor"
              defaultValue={values.clientName} className={field} {...errorProps("clientName", errors)} />
            <FieldError id="studio-clientName-error" message={errors.clientName} />
          </div>
          <div>
            <label className={label} htmlFor="studio-clientEmail">Client email</label>
            <input id="studio-clientEmail" name="clientEmail" type="email" required placeholder="name@example.com"
              ref={emailInput} onChange={(e) => setEmailText(e.currentTarget.value)}
              defaultValue={values.clientEmail} className={field} {...errorProps("clientEmail", errors)} />
            <FieldError id="studio-clientEmail-error" message={errors.clientEmail} />
            {emailSuggestion && (
              <p aria-live="polite" className="mt-2 text-[13px] text-[#1a1a1a]/70">
                Did you mean{" "}
                <button type="button" onClick={applyEmailSuggestion}
                  className="font-medium text-[#8c734b] underline underline-offset-4 [overflow-wrap:anywhere]">
                  {emailSuggestion}
                </button>
                ?
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="studio-journey">Journey title</label>
            <input id="studio-journey" name="journey" type="text" required placeholder="Maasai Mara & Zanzibar Honeymoon"
              defaultValue={values.journey} className={field} {...errorProps("journey", errors)} />
            <FieldError id="studio-journey-error" message={errors.journey} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="studio-summary">Short trip summary</label>
            <textarea id="studio-summary" name="summary" rows={3} required
              placeholder="Ten nights: four in the Mara at Angama, six on Zanzibar's east coast, private flights throughout."
              defaultValue={values.summary} className={area} {...errorProps("summary", errors)} />
            <FieldError id="studio-summary-error" message={errors.summary} />
          </div>
          <div>
            <label className={label} htmlFor="studio-type">Payment type</label>
            <select id="studio-type" name="type" defaultValue={values.type ?? "deposit"}
              className={`${field} appearance-none`} {...errorProps("type", errors)}>
              <option value="deposit">Deposit</option>
              <option value="balance">Balance</option>
              <option value="full">Full payment</option>
              <option value="instalment">Instalment</option>
              <option value="additional">Additional payment</option>
            </select>
            <FieldError id="studio-type-error" message={errors.type} />
          </div>
          <div>
            <label className={label} htmlFor="studio-bookingRef">Booking reference</label>
            <input id="studio-bookingRef" name="bookingRef" type="text" required placeholder="WA-261115-K7QD"
              autoCapitalize="characters" spellCheck={false}
              defaultValue={values.bookingRef} className={`${field} uppercase`} {...errorProps("bookingRef", errors)} />
            <FieldError id="studio-bookingRef-error" message={errors.bookingRef} />
            {!errors.bookingRef && (
              <p className="mt-2 text-[12px] leading-relaxed text-[#1a1a1a]/45">
                {followUp
                  ? "Same reference as this booking's earlier payments, so they show together."
                  : "Filled in for you. You can type your own instead."}
              </p>
            )}
          </div>
          <div>
            <label className={label} htmlFor="studio-amount">Amount</label>
            <input id="studio-amount" name="amount" type="text" inputMode="decimal" required placeholder="4,750"
              ref={amountInput} defaultValue={values.amount} onChange={(e) => setAmountText(e.currentTarget.value)}
              className={field} {...errorProps("amount", errors)} />
            <FieldError id="studio-amount-error" message={errors.amount} />
          </div>
          <div>
            <label className={label} htmlFor="studio-currency">Currency</label>
            <select id="studio-currency" name="currency" defaultValue={values.currency ?? defaultCurrency}
              onChange={(e) => setCurrencyText(e.currentTarget.value)}
              className={`${field} appearance-none`} {...errorProps("currency", errors)}>
              {usable.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
              {unusable.map((o) => (
                <option key={o.value} value={o.value} disabled>{o.value} — not switched on in Paystack yet</option>
              ))}
            </select>
            <FieldError id="studio-currency-error" message={errors.currency} />
            {unusable.length > 0 && !errors.currency && (
              <p className="mt-2 text-[12px] leading-relaxed text-[#1a1a1a]/45">
                {unusable.map((o) => o.value).join(" and ")} can be used once Paystack switches it on for your account.
              </p>
            )}
          </div>
          <AmountPreview amount={amountText} currency={currencyText} />
          <DepositCalculator currency={currencyText} onUse={applyCalculatedAmount} />
          <div>
            <label className={label} htmlFor="studio-dueDate">Due date</label>
            <input id="studio-dueDate" name="dueDate" type="date" required
              defaultValue={values.dueDate} className={field} {...errorProps("dueDate", errors)} />
            <FieldError id="studio-dueDate-error" message={errors.dueDate} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="studio-note">Note to the client (optional)</label>
            <textarea id="studio-note" name="note" rows={3}
              placeholder="Thank you for confirming. Once your deposit is received we will secure the lodges."
              defaultValue={values.note} className={area} {...errorProps("note", errors)} />
            <FieldError id="studio-note-error" message={errors.note} />
          </div>
        </div>

        {state.status === "error" && (
          <p role="alert" className="border-l-2 border-[#9b3b2f] pl-4 text-sm text-[#9b3b2f]">
            {state.message}
          </p>
        )}

        <div>
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending ? "Creating…" : "Create private link"}
          </button>
        </div>
      </form>

      {state.status === "created" ? (
        <LinkCard key={state.token} heading="Link ready" url={state.url} token={state.token} preview={state.preview}
          onStartOver={onStartOver} onNextPayment={() => onNextPayment(state.values)} />
      ) : (
        <aside className="border border-dashed border-[#1a1a1a]/15 p-8 text-sm leading-relaxed text-[#1a1a1a]/50 lg:p-10">
          The private link appears here once it&apos;s created. Links work until 30 days after
          their due date, and the amount inside a link can&apos;t be changed. A copy of every
          link email also goes to your team inbox.
        </aside>
      )}
    </div>
  );
}

/* ─────────────────────── Link card (create + check) ─────────────────────── */

const INITIAL_EMAIL_STATE: EmailLinkState = { status: "idle" };

function whatsAppHref(preview: LinkPreview, url: string, reminder: boolean): string {
  const what = `${preview.payment.toLowerCase()} of ${preview.amount} for ${preview.journey}`;
  const message = reminder
    ? `Dear ${preview.clientName}, a gentle reminder that your ${what} is due by ${preview.dueDate}. You can view and pay securely here: ${url}`
    : `Dear ${preview.clientName}, your ${what} is ready. You can view and pay securely here: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function LinkCard({
  heading,
  url,
  token,
  preview,
  reminder = false,
  status,
  onStartOver,
  onNextPayment,
}: {
  heading: string;
  url: string;
  token: string;
  preview: LinkPreview;
  /** Send and share as a reminder rather than the first request. */
  reminder?: boolean;
  /** Paid/expired line shown on the "Check a link" view. */
  status?: React.ReactNode;
  /** Shows "New booking", which clears the form and picks a new reference. */
  onStartOver?: () => void;
  /** Shows "Next payment for this booking", which refills the form for the same booking. */
  onNextPayment?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const linkInput = useRef<HTMLInputElement>(null);
  const [emailState, emailAction, emailing] = useActionState(emailLink, INITIAL_EMAIL_STATE);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      linkInput.current?.select();
    }
  };

  const rows: [string, string][] = [
    ["Client", preview.clientName],
    ["Email", preview.clientEmail],
    ["Journey", preview.journey],
    ["Due by", preview.dueDate],
    ["Booking ref", preview.bookingRef],
    ["Link works until", preview.expires],
  ];

  return (
    <section aria-live="polite" className={`${card} flex min-w-0 flex-col gap-7`}>
      <div className="flex flex-col gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#8c734b]">{heading}</p>
        <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a] [overflow-wrap:anywhere]">
          {preview.payment} · {preview.amount}
        </h2>
        {status}
      </div>

      <dl className="flex flex-col">
        {rows.map(([term, value]) => (
          <div key={term} className="grid grid-cols-[130px_minmax(0,1fr)] gap-4 border-t border-[#1a1a1a]/8 py-3">
            <dt className="pt-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#1a1a1a]/45">{term}</dt>
            <dd className="min-w-0 font-serif text-[16px] text-[#1a1a1a] [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>

      <div>
        <label className={label} htmlFor={`link-${token.slice(0, 8)}`}>Private link</label>
        <input id={`link-${token.slice(0, 8)}`} ref={linkInput} readOnly value={url} onFocus={(e) => e.currentTarget.select()}
          className={`${field} font-mono text-[12px]`} />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={copy} className={secondaryButton}>
            {copied ? "Copied" : "Copy link"}
          </button>
          <a href={whatsAppHref(preview, url, reminder)} target="_blank" rel="noreferrer" className={secondaryButton}>
            WhatsApp
          </a>
          <a href={url} target="_blank" rel="noreferrer" className={secondaryButton}>
            Open
          </a>
        </div>
      </div>

      <form action={emailAction} className="flex flex-col gap-3 border-t border-[#1a1a1a]/8 pt-6">
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="kind" value={reminder ? "reminder" : "send"} />
        <button type="submit" disabled={emailing || emailState.status === "sent"} className={primaryButton}>
          {emailing
            ? "Sending…"
            : emailState.status === "sent"
              ? reminder ? "Reminder sent" : "Email sent"
              : reminder ? "Email a reminder" : "Email link to client"}
        </button>
        {emailState.status === "sent" ? (
          <p className="text-[13px] text-[#1a1a1a]/60">Sent to {emailState.to}, with a copy to your team inbox.</p>
        ) : (
          <p className="text-[13px] text-[#1a1a1a]/50">
            Sends the branded {reminder ? "reminder" : "payment"} email to {preview.clientEmail}.
          </p>
        )}
        {emailState.status === "error" && (
          <p role="alert" className={errorText}>
            {emailState.message}
          </p>
        )}
      </form>

      {(onStartOver || onNextPayment) && (
        <div className="flex flex-wrap gap-3 border-t border-[#1a1a1a]/8 pt-6">
          {onNextPayment && (
            <button type="button" onClick={onNextPayment} className={secondaryButton}>
              Next payment for this booking
            </button>
          )}
          {onStartOver && (
            <button type="button" onClick={onStartOver} className={secondaryButton}>
              New booking
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/* ───────────────────────────── Check a link ───────────────────────────── */

const INITIAL_CHECK_STATE: CheckLinkState = { status: "idle" };

export function CheckLinkPanel({ acceptedCurrencies }: { acceptedCurrencies: string[] }) {
  const [state, action, pending] = useActionState(checkLink, INITIAL_CHECK_STATE);
  const [next, setNext] = useState<Partial<LinkFormValues> | null>(null);

  if (next) {
    return (
      <div className="flex flex-col gap-6">
        <button type="button" onClick={() => setNext(null)}
          className="self-start text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8c734b] underline-offset-4 hover:underline">
          ← Back to Check a link
        </button>
        <LinkComposer acceptedCurrencies={acceptedCurrencies} initial={next} />
      </div>
    );
  }
  const startNext = state.status === "found" ? () => setNext(nextPaymentPrefill(state.prefill)) : undefined;

  return (
    <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[minmax(0,1fr)_460px]">
      <form action={action} className={`${card} flex flex-col gap-6`}>
        <div className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl tracking-tight text-[#1a1a1a]">Check a link you&apos;ve sent</h2>
          <p className="text-sm leading-relaxed text-[#1a1a1a]/55">
            Paste a payment link to see its details and whether it has been paid. From there you can
            send a reminder by email or WhatsApp.
          </p>
        </div>
        <div>
          <label className={label} htmlFor="check-link">Payment link</label>
          <textarea id="check-link" name="link" rows={3} required spellCheck={false}
            placeholder="https://theafricanwanderlusts.com/pay/…" className={`${area} font-mono text-[12px]`} />
        </div>
        {state.status === "error" && (
          <p role="alert" className={errorText}>
            {state.message}
          </p>
        )}
        <div>
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending ? "Checking…" : "Check link"}
          </button>
        </div>
      </form>

      {state.status === "found" ? (
        state.paid || state.expired ? (
          <section aria-live="polite" className={`${card} flex min-w-0 flex-col gap-4`}>
            <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#8c734b]">
              {state.paid ? "Paid" : "Link expired"}
            </p>
            <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a] [overflow-wrap:anywhere]">
              {state.preview.payment} · {state.preview.amount}
            </h2>
            <p className="text-[15px] leading-relaxed text-[#1a1a1a]/70 [overflow-wrap:anywhere]">
              {state.paid
                ? `${state.preview.clientName} paid ${state.paid.amount} on ${state.paid.paidOn}. Paystack reference ${state.paid.reference}.`
                : `This link closed 30 days after its due date (${state.preview.dueDate}) and wasn't paid. Create a new link if the payment is still due.`}
            </p>
            <p className="text-[13px] text-[#1a1a1a]/50">
              {state.preview.journey} · {state.preview.bookingRef} · {state.preview.clientEmail}
            </p>
            <div className="border-t border-[#1a1a1a]/8 pt-5">
              <button type="button" onClick={startNext} className={secondaryButton}>
                Next payment for this booking
              </button>
            </div>
          </section>
        ) : (
          <LinkCard
            key={state.token}
            heading={state.paidUnknown ? "Not yet confirmed as paid" : "Not paid yet"}
            url={state.url}
            token={state.token}
            preview={state.preview}
            reminder
            onNextPayment={startNext}
            status={
              state.currencyProblem ? (
                <p className="text-[13px] text-[#9b3b2f]">{state.currencyProblem}</p>
              ) : state.paidUnknown ? (
                <p className="text-[13px] text-[#9b3b2f]">Paystack couldn&apos;t be reached to confirm, so check again before chasing.</p>
              ) : (
                <p className="text-[13px] text-[#1a1a1a]/55">Due by {state.preview.dueDate}.</p>
              )
            }
          />
        )
      ) : (
        <aside className="border border-dashed border-[#1a1a1a]/15 p-8 text-sm leading-relaxed text-[#1a1a1a]/50 lg:p-10">
          The link&apos;s details and payment status appear here. Reminders are never sent for a link
          that has already been paid.
        </aside>
      )}
    </div>
  );
}

/* ──────────────────────────── Resend receipt ──────────────────────────── */

const INITIAL_RESEND_STATE: ResendReceiptState = { status: "idle" };

export function ResendReceiptButton({ reference }: { reference: string }) {
  const [state, action, pending] = useActionState(resendReceipt, INITIAL_RESEND_STATE);
  return (
    <form action={action} className="flex flex-col items-start gap-1">
      <input type="hidden" name="reference" value={reference} />
      <button type="submit" disabled={pending || state.status === "sent"}
        className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8c734b] underline-offset-4 hover:underline disabled:cursor-default disabled:no-underline disabled:opacity-70">
        {pending ? "Sending…" : state.status === "sent" ? "Receipt sent" : "Resend receipt"}
      </button>
      {state.status === "error" && <span role="alert" className="text-[12px] text-[#9b3b2f]">{state.message}</span>}
    </form>
  );
}
