import { notFound } from "next/navigation";
import { paymentsEnabled } from "./config";

/**
 * Call first in every payments page, Server Action and route handler.
 * Unless PAYMENTS_ENABLED is exactly "true", the request gets the site's 404.
 */
export function requirePaymentsEnabled(): void {
  if (!paymentsEnabled()) notFound();
}

/** Route handler version: a plain 404 response, or null to carry on. */
export function paymentsDisabledResponse(): Response | null {
  return paymentsEnabled() ? null : new Response("Not found", { status: 404 });
}
