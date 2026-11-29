import { requireAdminPage } from "@/lib/server/auth";
import { HomepageControl } from "@/components/admin/HomepageControl";

export const dynamic = "force-dynamic";

export default async function HomepageControlPage() {
  await requireAdminPage();
  return <HomepageControl />;
}
