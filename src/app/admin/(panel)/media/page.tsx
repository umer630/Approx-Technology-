import { requireAdminPage } from "@/lib/server/auth";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  await requireAdminPage();
  return <MediaLibrary />;
}
