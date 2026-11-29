import { NextResponse } from "next/server";
import { adminRoute, readJson } from "@/lib/server/admin-route";
import { HttpError, assertCollection, deleteRecord, updateRecord } from "@/lib/server/admin-crud";
import { logActivity, revalidateSite } from "@/lib/server/activity";
import { getModuleByCollection } from "@/lib/admin/modules";
import { getStore } from "@/lib/db";

type Ctx = RouteContext<"/api/admin/c/[collection]/[id]">;

const label = (collection: string, row: Record<string, unknown>) =>
  String(row[getModuleByCollection(collection)?.titleField ?? "name"] ?? row.id);

export const GET = adminRoute<Ctx>(async (_req, ctx) => {
  const { collection: c, id } = await ctx.params;
  const collection = assertCollection(c);
  const item = await (await getStore()).get(collection, id);
  if (!item) throw new HttpError(404, "Item not found");
  return NextResponse.json({ item });
});

export const PATCH = adminRoute<Ctx>(async (req, ctx) => {
  const { collection: c, id } = await ctx.params;
  const collection = assertCollection(c);
  const body = await readJson(req);
  const item = await updateRecord(collection, id, body);
  await logActivity("Updated", collection, label(collection, item));
  revalidateSite();
  return NextResponse.json({ item });
});

export const DELETE = adminRoute<Ctx>(async (_req, ctx) => {
  const { collection: c, id } = await ctx.params;
  const collection = assertCollection(c);
  const item = await deleteRecord(collection, id);
  await logActivity("Deleted", collection, label(collection, item));
  revalidateSite();
  return NextResponse.json({ ok: true });
});
