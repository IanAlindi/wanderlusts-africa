import { listLinkPayments, type LinkPaymentRow } from "@/lib/payments/checkout";
import { PAYMENT_TYPES, type Currency } from "@/lib/payments/config";
import { formatMoney } from "@/lib/payments/money";
import { PaystackApiError } from "@/lib/payments/paystack";
import { ResendReceiptButton } from "./StudioForms";
import { card, field, label, primaryButton } from "./styles";

/**
 * Payments made through payment links, read live from Paystack (there is no
 * database). Only transactions carrying our signed metadata are listed.
 */
export default async function PaymentsView({ query, includeUnfinished }: { query: string; includeUnfinished: boolean }) {
  let result: Awaited<ReturnType<typeof listLinkPayments>> | null = null;
  try {
    result = await listLinkPayments({ query, includeUnfinished });
  } catch (err) {
    const detail = err instanceof PaystackApiError ? `Paystack ${err.httpStatus}` : err instanceof Error ? err.name : "unknown";
    console.error(`[payments] studio payments list failed (${detail})`);
  }

  const totals = new Map<Currency, number>();
  for (const row of result?.rows ?? []) {
    if (row.state === "success") totals.set(row.currency, (totals.get(row.currency) ?? 0) + row.amount);
  }
  const totalText = [...totals].map(([currency, amount]) => formatMoney(amount, currency)).join(" · ");

  return (
    <div className="flex flex-col gap-8">
      <form method="get" action="/studio/payments" className={`${card} flex flex-col gap-5 lg:flex-row lg:items-end`}>
        <input type="hidden" name="view" value="payments" />
        <div className="flex-1">
          <label className={label} htmlFor="payments-q">Search</label>
          <input id="payments-q" name="q" type="search" defaultValue={query} className={field}
            placeholder="Booking reference, client name, email or Paystack reference" />
        </div>
        <label className="flex h-14 items-center gap-3 text-[14px] text-[#1a1a1a]/70">
          <input type="checkbox" name="all" value="1" defaultChecked={includeUnfinished} className="size-4 accent-[#8c734b]" />
          Include unfinished attempts
        </label>
        <button type="submit" className={primaryButton}>Search</button>
      </form>

      {!result ? (
        <p role="alert" className="border-l-2 border-[#9b3b2f] pl-4 text-sm text-[#9b3b2f]">
          Paystack couldn&apos;t be reached just now, so payments can&apos;t be listed. Try again in a moment.
        </p>
      ) : (
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="text-[14px] text-[#1a1a1a]/60">
              {result.rows.length === 0
                ? query
                  ? `No payments found for “${query}”.`
                  : "No payments through payment links yet."
                : `${result.rows.length} ${result.rows.length === 1 ? "payment" : "payments"}${query ? ` matching “${query}”` : ""}, newest first.`}
            </p>
            {totalText && (
              <p className="text-[14px] text-[#1a1a1a]/70">
                Received{query ? "" : " in this list"}: <strong className="font-serif text-[18px] text-[#1a1a1a]">{totalText}</strong>
              </p>
            )}
          </div>

          {result.rows.length > 0 && (
            <div className="overflow-x-auto border border-[#1a1a1a]/10 bg-white">
              <table className="w-full min-w-[920px] text-left">
                <thead>
                  <tr className="border-b border-[#1a1a1a]/10 text-[10px] uppercase tracking-[0.24em] text-[#1a1a1a]/45">
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Client</th>
                    <th className="px-5 py-4 font-medium">Booking</th>
                    <th className="px-5 py-4 font-medium">Payment</th>
                    <th className="px-5 py-4 text-right font-medium">Amount</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <PaymentRow key={row.reference} row={row} />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {result.truncated && (
            <p className="text-[13px] text-[#1a1a1a]/50">
              Showing the most recent payments only. Search by booking reference or client email to find older ones.
            </p>
          )}
          <p className="text-[13px] text-[#1a1a1a]/45">
            Refunds and disputes are handled in the Paystack dashboard.
          </p>
        </section>
      )}
    </div>
  );
}

function formatWhen(date: string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Nairobi",
  });
}

function StatusBadge({ row }: { row: LinkPaymentRow }) {
  if (row.state === "success") {
    return <span className="inline-block bg-[#8c734b] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#faf8f4]">Paid</span>;
  }
  const text =
    row.state === "pending"
      ? "Processing"
      : row.status === "abandoned"
        ? "Not completed"
        : row.status === "reversed"
          ? "Reversed"
          : "Failed";
  return (
    <span className="inline-block border border-[#1a1a1a]/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1a1a1a]/60">
      {text}
    </span>
  );
}

function PaymentRow({ row }: { row: LinkPaymentRow }) {
  return (
    <tr className="border-b border-[#1a1a1a]/8 align-top text-[14px] text-[#1a1a1a] last:border-b-0">
      <td className="whitespace-nowrap px-5 py-4 text-[#1a1a1a]/70">{formatWhen(row.date)}</td>
      <td className="px-5 py-4">
        <div className="font-serif text-[16px] [overflow-wrap:anywhere]">{row.clientName}</div>
        <div className="text-[12px] text-[#1a1a1a]/50 [overflow-wrap:anywhere]">{row.clientEmail}</div>
      </td>
      <td className="px-5 py-4">
        <div className="font-medium">{row.bookingRef}</div>
        <div className="text-[12px] text-[#1a1a1a]/50 [overflow-wrap:anywhere]">{row.journey}</div>
      </td>
      <td className="whitespace-nowrap px-5 py-4">{PAYMENT_TYPES[row.paymentType].label}</td>
      <td className="whitespace-nowrap px-5 py-4 text-right font-serif text-[16px]">{formatMoney(row.amount, row.currency)}</td>
      <td className="px-5 py-4"><StatusBadge row={row} /></td>
      <td className="px-5 py-4">
        <div className="font-mono text-[11px] text-[#1a1a1a]/60">{row.reference}</div>
        {row.state === "success" && <ResendReceiptButton reference={row.reference} />}
      </td>
    </tr>
  );
}
