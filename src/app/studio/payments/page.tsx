import Image from "next/image";
import Link from "next/link";
import { PasscodeForm, PaymentLinkStudio } from "@/components/payments/StudioForms";
import { isTestMode } from "@/lib/payments/config";
import { requirePaymentsEnabled } from "@/lib/payments/guard";
import { isStudioSignedIn } from "@/lib/payments/studio-auth";
import { signOut } from "./actions";

export default async function StudioPaymentsPage() {
  requirePaymentsEnabled();
  const signedIn = await isStudioSignedIn();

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
      </header>

      <div className="mx-auto max-w-[1440px] px-8 py-14 pb-24">
        {signedIn ? (
          <>
            <div className="mb-10 max-w-2xl">
              <h1 className="font-serif text-4xl tracking-tight text-[#1a1a1a] lg:text-5xl">Private payment links</h1>
              <p className="mt-3 text-base leading-relaxed text-[#1a1a1a]/55">
                Create a link for a deposit, balance or full payment. The amount is sealed inside the
                link, and every payment is confirmed with Paystack on the server.
              </p>
            </div>
            <PaymentLinkStudio />
          </>
        ) : (
          <PasscodeForm />
        )}
      </div>
    </main>
  );
}
