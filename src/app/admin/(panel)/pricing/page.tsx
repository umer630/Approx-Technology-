import { requireAdminPage } from "@/lib/server/auth";
import { PricingManager } from "@/components/admin/PricingManager";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  await requireAdminPage();
  return <PricingManager />;
}
