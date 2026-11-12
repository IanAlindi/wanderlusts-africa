import { redirect } from "next/navigation";
import { requirePaymentsEnabled } from "@/lib/payments/guard";

export default function StudioIndex() {
  requirePaymentsEnabled();
  redirect("/studio/payments");
}
