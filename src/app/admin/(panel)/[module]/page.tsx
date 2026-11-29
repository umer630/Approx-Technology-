import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getModule } from "@/lib/admin/modules";
import { requireAdminPage } from "@/lib/server/auth";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const dynamic = "force-dynamic";

export default async function ModulePage({ params }: PageProps<"/admin/[module]">) {
  await requireAdminPage();
  const { module } = await params;
  const mod = getModule(module);
  if (!mod || mod.key === "packages" || mod.key === "pricing-rules") notFound();
  return (
    <Suspense>
      <ResourceManager moduleKey={mod.key} />
    </Suspense>
  );
}
