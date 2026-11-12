import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requirePaymentsEnabled } from "@/lib/payments/guard";

export default async function StudioIndex() {
  // Check PAYMENTS_ENABLED on every request, not once at build time.
  await connection();
  requirePaymentsEnabled();
  redirect("/studio/payments");
}
