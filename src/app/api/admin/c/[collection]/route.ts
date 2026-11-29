import { NextResponse } from "next/server";
import { adminRoute, readJson } from "@/lib/server/admin-route";
import { assertCollection, createRecord, listRecords } from "@/lib/server/admin-crud";
import { logActivity, revalidateSite } from "@/lib/server/activity";
import { getModuleByCollection } from "@/lib/admin/modules";

type Ctx = RouteContext<"/api/admin/c/[collection]">;

export const GET = adminRoute<Ctx>(async (req, ctx) => {
  const collection = assertCollection((await ctx.params).collection);
  const sp = new URL(req.url).searchParams;
  const mod = getModuleByCollection(collection);
  const result = await listRecords(collection, {
    q: sp.get("q")?.slice(0, 200) || undefined,
    searchFields: mod?.searchFields,
    filterField: sp.get("filterField") || undefined,
    filterValue: sp.get("filterValue") || undefined,
    sort: sp.get("sort") || mod?.sort.field,
    dir: (sp.get("dir") as "asc" | "desc") || mod?.sort.dir,
    page: Number(sp.get("page")) || 1,
    pageSize: Number(sp.get("pageSize")) || 25,
  });
  return NextResponse.json(result);
});

export const POST = adminRoute<Ctx>(async (req, ctx) => {
  const collection = assertCollection((await ctx.params).collection);
  const body = await readJson(req);
  const record = await createRecord(collection, body);
  const mod = getModuleByCollection(collection);
  await logActivity("Created", collection, String(record[mod?.titleField ?? "name"] ?? record.id));
  revalidateSite();
  return NextResponse.json({ item: record }, { status: 201 });
});
