"use client";

import { useActionState, useRef, useState } from "react";
import {
  createLink,
  emailLink,
  signIn,
  type CreateLinkState,
  type EmailLinkState,
  type LinkPreview,
  type SignInState,
} from "@/app/studio/payments/actions";
import type { Currency } from "@/lib/payments/config";
import type { LinkFieldErrors, LinkFormValues } from "@/lib/payments/link-form";
import { formatMoney, toSubunits } from "@/lib/payments/money";

// Local check so the server-only config module stays out of the browser bundle.
const isCurrency = (value: string): value is Currency => value === "USD" || value === "KES";
import { area, card, errorText, field, label, primaryButton, secondaryButton } from "./styles";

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

export function PaymentLinkStudio() {
  const [state, action, pending] = useActionState(createLink, INITIAL_LINK_STATE);
  const values: Partial<LinkFormValues> = state.status === "idle" ? {} : state.values;
  const errors: LinkFieldErrors = state.status === "error" ? state.errors : {};
  const [amountText, setAmountText] = useState("");
  const [currencyText, setCurrencyText] = useState("USD");

  return (
    <div className="grid grid-cols-1 items-start gap-10 xl:grid-cols-[minmax(0,1fr)_460px]">
      <form action={action} noValidate className={`${card} flex flex-col gap-8`}>
        <div className="flex items-center gap-5 border-b border-[#1a1a1a]/8 pb-6">
          <span className="font-serif text-4xl leading-none text-[#8c734b]/35">01</span>
          <span className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#1a1a1a]">
            New payment link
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
              defaultValue={values.clientEmail} className={field} {...errorProps("clientEmail", errors)} />
            <FieldError id="studio-clientEmail-error" message={errors.clientEmail} />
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
            </select>
            <FieldError id="studio-type-error" message={errors.type} />
          </div>
          <div>
            <label className={label} htmlFor="studio-bookingRef">Booking reference</label>
            <input id="studio-bookingRef" name="bookingRef" type="text" required placeholder="WA-2027-014"
              autoCapitalize="characters" spellCheck={false}
              defaultValue={values.bookingRef} className={`${field} uppercase`} {...errorProps("bookingRef", errors)} />
            <FieldError id="studio-bookingRef-error" message={errors.bookingRef} />
          </div>
          <div>
            <label className={label} htmlFor="studio-amount">Amount</label>
            <input id="studio-amount" name="amount" type="text" inputMode="decimal" required placeholder="4,750"
              defaultValue={values.amount} onChange={(e) => setAmountText(e.currentTarget.value)}
              className={field} {...errorProps("amount", errors)} />
            <FieldError id="studio-amount-error" message={errors.amount} />
          </div>
          <div>
            <label className={label} htmlFor="studio-currency">Currency</label>
            <select id="studio-currency" name="currency" defaultValue={values.currency ?? "USD"}
              onChange={(e) => setCurrencyText(e.currentTarget.value)}
              className={`${field} appearance-none`} {...errorProps("currency", errors)}>
              <option value="USD">USD — US dollars</option>
              <option value="KES">KES — Kenyan shillings</option>
            </select>
            <FieldError id="studio-currency-error" message={errors.currency} />
          </div>
          <AmountPreview amount={amountText} currency={currencyText} />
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
        <CreatedLink key={state.token} url={state.url} token={state.token} preview={state.preview} />
      ) : (
        <aside className="border border-dashed border-[#1a1a1a]/15 p-8 text-sm leading-relaxed text-[#1a1a1a]/50 lg:p-10">
          The private link appears here once it&apos;s created. Links work until 30 days after
          their due date, and the amount inside a link can&apos;t be changed.
        </aside>
      )}
    </div>
  );
}

const INITIAL_EMAIL_STATE: EmailLinkState = { status: "idle" };

function CreatedLink({ url, token, preview }: { url: string; token: string; preview: LinkPreview }) {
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
        <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#8c734b]">Link ready</p>
        <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a] [overflow-wrap:anywhere]">
          {preview.payment} · {preview.amount}
        </h2>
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
        <label className={label} htmlFor="studio-link">Private link</label>
        <input id="studio-link" ref={linkInput} readOnly value={url} onFocus={(e) => e.currentTarget.select()}
          className={`${field} font-mono text-[12px]`} />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={copy} className={secondaryButton}>
            {copied ? "Copied" : "Copy link"}
          </button>
          <a href={url} target="_blank" rel="noreferrer" className={secondaryButton}>
            Open
          </a>
        </div>
      </div>

      <form action={emailAction} className="flex flex-col gap-3 border-t border-[#1a1a1a]/8 pt-6">
        <input type="hidden" name="token" value={token} />
        <button type="submit" disabled={emailing || emailState.status === "sent"} className={primaryButton}>
          {emailing ? "Sending…" : emailState.status === "sent" ? "Email sent" : "Email link to client"}
        </button>
        {emailState.status === "sent" ? (
          <p className="text-[13px] text-[#1a1a1a]/60">Sent to {emailState.to}.</p>
        ) : (
          <p className="text-[13px] text-[#1a1a1a]/50">Sends the branded payment email to {preview.clientEmail}.</p>
        )}
        {emailState.status === "error" && (
          <p role="alert" className={errorText}>
            {emailState.message}
          </p>
        )}
      </form>
    </section>
  );
}
