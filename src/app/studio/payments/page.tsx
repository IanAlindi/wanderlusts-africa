import Image from "next/image";
import Link from "next/link";
import PaymentsView from "@/components/payments/PaymentsView";
import { CheckLinkPanel, PasscodeForm, PaymentLinkStudio } from "@/components/payments/StudioForms";
import { newBookingRef } from "@/lib/payments/booking-ref";
import { CURRENCIES, isTestMode } from "@/lib/payments/config";
import { requirePaymentsEnabledAtRequest } from "@/lib/payments/guard";
import { acceptedCurrencies } from "@/lib/payments/paystack";
import { isStudioSignedIn } from "@/lib/payments/studio-auth";
import { signOut } from "./actions";

type View = "create" | "payments" | "check";

const VIEWS: { view: View; label: string; href: string; title: string; intro: string }[] = [
  {
    view: "create",
    label: "Create link",
    href: "/studio/payments",
    title: "Private payment links",
    intro:
      "Create a link for a deposit, balance, instalment or full payment. The amount is sealed inside the link, and every payment is confirmed with Paystack on the server.",
  },
  {
    view: "payments",
    label: "Payments",
    href: "/studio/payments?view=payments",
    title: "Payments received",
    intro:
      "Every payment made through a payment link, read live from Paystack. Search by booking reference to see what a booking has paid so far.",
  },
  {
    view: "check",
    label: "Check a link",
    href: "/studio/payments?view=check",
    title: "Check a link",
    intro: "See whether a link you've sent has been paid, and send a reminder if it hasn't.",
  },
];

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function StudioPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePaymentsEnabledAtRequest();
  const signedIn = await isStudioSignedIn();
  const params = await searchParams;
  const requested = first(params.view);
  const view: View = requested === "payments" || requested === "check" ? requested : "create";
  const current = VIEWS.find((v) => v.view === view)!;

  return (
    <main className="min-h-screen bg-[#faf8f4]">
      <header className="border-b border-[#1a1a1a]/8 bg-[#faf8f4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-3 px-8 py-3">
          <Link href="/" aria-label="The African Wanderlusts — home" className="shrink-0">
            <Image src="/images/logo.svg" alt="The African Wanderlusts" width={64} height={64} className="h-16 w-16 object-contain" />
          </Link>
          <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-[#1a1a1a]/70">Payments Studio</p>
          {isTestMode() && (
            <span className="rounded-full border border-[#8c734b]/40 bg-[#f2ece1] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#8c734b]">
              Test mode
            </span>
          )}
          {signedIn && (
            <form action={signOut} className="ml-auto">
              <button type="submit" className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#1a1a1a]/55 transition-colors hover:text-[#8c734b]">
                Sign out
              </button>
            </form>
          )}
        </div>
        {signedIn && (
          <nav aria-label="Studio" className="mx-auto flex max-w-[1440px] gap-8 overflow-x-auto px-8">
            {VIEWS.map((v) => (
              <Link
                key={v.view}
                href={v.href}
                aria-current={v.view === view ? "page" : undefined}
                className={`whitespace-nowrap border-b-2 pb-3 pt-1 text-[11px] font-semibold uppercase tracking-[0.25em] transition-colors ${
                  v.view === view
                    ? "border-[#8c734b] text-[#1a1a1a]"
                    : "border-transparent text-[#1a1a1a]/45 hover:text-[#8c734b]"
                }`}
              >
                {v.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <div className="mx-auto max-w-[1440px] px-8 py-14 pb-24">
        {signedIn ? (
          <>
            <div className="mb-10 max-w-2xl">
              <h1 className="font-serif text-4xl tracking-tight text-[#1a1a1a] lg:text-5xl">{current.title}</h1>
              <p className="mt-3 text-base leading-relaxed text-[#1a1a1a]/55">{current.intro}</p>
            </div>
            {view === "create" && (
              <PaymentLinkStudio
                acceptedCurrencies={(await acceptedCurrencies()) ?? [...CURRENCIES]}
                suggestedRef={newBookingRef()}
              />
            )}
            {view === "payments" && (
              <PaymentsView query={first(params.q).slice(0, 120)} includeUnfinished={first(params.all) === "1"} />
            )}
            {view === "check" && <CheckLinkPanel acceptedCurrencies={(await acceptedCurrencies()) ?? [...CURRENCIES]} />}
          </>
        ) : (
          <PasscodeForm />
        )}
      </div>
    </main>
  );
}
