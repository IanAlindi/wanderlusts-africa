import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { paymentsEnabled } from "./config";

/**
 * Call first in every payments Server Action and layout.
 * Unless PAYMENTS_ENABLED is exactly "true", the request gets the site's 404.
 */
export function requirePaymentsEnabled(): void {
  if (!paymentsEnabled()) notFound();
}

/**
 * Page version: waits for the request before checking, so a build made with
 * payments off never bakes a static 404 into the deployment (and one made with
 * them on never skips the check).
 */
export async function requirePaymentsEnabledAtRequest(): Promise<void> {
  await connection();
  requirePaymentsEnabled();
}

/** Route handler version: a plain 404 response, or null to carry on. */
export function paymentsDisabledResponse(): Response | null {
  return paymentsEnabled() ? null : new Response("Not found", { status: 404 });
}

/**
 * Metadata for the private payment pages. With payments off it adds nothing,
 * so their 404 looks like any other missing page and doesn't name the feature.
 */
export function privatePageMetadata(title: string): Metadata {
  if (!paymentsEnabled()) return {};
  return {
    title,
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
    // Links carry their token in the URL: never send it on to Paystack or anyone else.
    // (same-origin, not no-referrer, which makes form posts send "Origin: null" and fail.)
    referrer: "same-origin",
  };
}
