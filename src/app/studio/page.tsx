import { redirect } from "next/navigation";
import { requirePaymentsEnabledAtRequest } from "@/lib/payments/guard";

export default async function StudioIndex() {
  await requirePaymentsEnabledAtRequest();
  redirect("/studio/payments");
}
