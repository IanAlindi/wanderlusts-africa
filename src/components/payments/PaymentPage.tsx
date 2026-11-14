import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { CONTACT_EMAIL } from "@/lib/payments/config";

/** Page frame for /pay: the site's Nav, a dark hero like /book, and the Footer. */
export function PaymentShell({
  eyebrow,
  title,
  subtitle,
  testMode,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  testMode?: boolean;
  children: React.ReactNode;
}) {
  return (
    <main className="bg-[#faf8f4]">
      <Nav />
      <section className="bg-[#111111] px-8 py-20 text-[#faf8f4] lg:py-24">
        <div className="mx-auto max-w-[1120px]">
          <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.45em] text-[#c5a572]">{eyebrow}</p>
          <h1 className="max-w-3xl font-serif text-4xl leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">
            {title}
            {subtitle && (
              <>
                <br />
                <span className="italic text-[#faf8f4]/40">{subtitle}</span>
              </>
            )}
          </h1>
          {testMode && (
            <p className="mt-8 inline-block rounded-full border border-[#faf8f4]/18 px-4 py-1.5 text-[12px] text-[#faf8f4]/60">
              Test mode: no real money moves
            </p>
          )}
        </div>
      </section>
      <section className="mx-auto max-w-[1120px] px-8 py-16 pb-24 lg:py-20">{children}</section>
      <Footer />
    </main>
  );
}

export function DetailList({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="flex flex-col">
      {rows
        .filter(([, value]) => value.trim().length > 0)
        .map(([term, value]) => (
          <div key={term} className="grid grid-cols-1 gap-1 border-t border-[#1a1a1a]/8 py-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6">
            <dt className="pt-1 text-[10px] font-medium uppercase tracking-[0.28em] text-[#1a1a1a]/45">{term}</dt>
            <dd className="min-w-0 font-serif text-[17px] leading-relaxed text-[#1a1a1a] [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

type Tone = "success" | "pending" | "failed" | "neutral";

function StatusIcon({ tone }: { tone: Tone }) {
  const stroke = tone === "success" ? "#faf8f4" : "#8c734b";
  const ring =
    tone === "success" ? "bg-[#8c734b]" : "border border-[#8c734b]/40 bg-[#f2ece1]";
  return (
    <div className={`flex h-14 w-14 items-center justify-center rounded-full ${ring}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-6">
        {tone === "success" && <polyline points="20 6 9 17 4 12" />}
        {tone === "pending" && (
          <>
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8v4l2.5 2.5" />
          </>
        )}
        {tone === "failed" && <path d="M7 7l10 10M17 7L7 17" />}
        {tone === "neutral" && (
          <>
            <path d="M12 8v5" />
            <circle cx="12" cy="16.5" r="0.6" fill={stroke} />
          </>
        )}
      </svg>
    </div>
  );
}

export function StatusPanel({
  tone,
  title,
  children,
}: {
  tone: Tone;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-8 border border-[#1a1a1a]/10 bg-white px-8 py-16 text-center sm:px-12 lg:py-20">
      <StatusIcon tone={tone} />
      <div className="flex w-full min-w-0 max-w-xl flex-col items-center gap-5 [overflow-wrap:anywhere]">
        <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a] sm:text-4xl">{title}</h2>
        {children}
      </div>
    </div>
  );
}

/** Shown while a payment page loads (it checks with Paystack first). */
export function LoadingPanel({ title, text }: { title: string; text: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-6 border border-[#1a1a1a]/10 bg-white px-8 py-16 text-center sm:px-12 lg:py-20">
      <span className="size-10 animate-spin rounded-full border-2 border-[#8c734b] border-r-transparent" aria-hidden="true" />
      <h2 className="font-serif text-3xl tracking-tight text-[#1a1a1a] sm:text-4xl">{title}</h2>
      <p className="max-w-md text-base leading-relaxed text-[#1a1a1a]/60">{text}</p>
    </div>
  );
}

export function ContactLine() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-[#8c734b] transition-opacity hover:opacity-75">
      {CONTACT_EMAIL}
    </a>
  );
}

export function ActionRow({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 flex flex-wrap items-center justify-center gap-3">{children}</div>;
}

/** Shown for tampered, mistyped and expired links. */
export function LinkUnavailable({ reason }: { reason: "invalid" | "expired" }) {
  return (
    <PaymentShell eyebrow="Private payment" title="This link is no longer valid">
      <StatusPanel tone="neutral" title="Please contact us">
        <p className="text-base leading-relaxed text-[#1a1a1a]/60">
          {reason === "expired"
            ? "For your security, payment links close 30 days after their due date."
            : "This payment link may be incomplete, or it may have been replaced."}{" "}
          Write to us at <ContactLine /> and your planner will send you a fresh link.
        </p>
        <ActionRow>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`inline-flex h-12 items-center justify-center bg-[#1a1a1a] px-10 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#faf8f4] transition-colors duration-500 hover:bg-[#8c734b]`}>
            Email us
          </a>
        </ActionRow>
      </StatusPanel>
    </PaymentShell>
  );
}
