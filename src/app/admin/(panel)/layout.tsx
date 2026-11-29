import { requireAdminPage } from "@/lib/server/auth";
import { getStore } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  await requireAdminPage();
  const store = await getStore();
  const [requests, messages] = await Promise.all([store.list("custom_requests"), store.list("contact_messages")]);
  const counts = {
    requests: requests.filter((r) => r.status === "new").length,
    messages: messages.filter((r) => r.status === "new").length,
  };
  return <AdminShell counts={counts}>{children}</AdminShell>;
}
