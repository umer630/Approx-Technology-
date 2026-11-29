import { NextResponse } from "next/server";
import type { z } from "zod";
import { adminRoute, readJson } from "@/lib/server/admin-route";
import { HttpError } from "@/lib/server/admin-crud";
import { SETTINGS_SCHEMAS, type SettingsKey } from "@/lib/content/schemas";
import { getStore } from "@/lib/db";
import { logActivity, revalidateSite } from "@/lib/server/activity";

type Ctx = RouteContext<"/api/admin/settings/[key]">;

function schemaFor(key: string): z.ZodType {
  if (!(key in SETTINGS_SCHEMAS)) throw new HttpError(404, "Unknown settings");
  return SETTINGS_SCHEMAS[key as SettingsKey];
}

export const GET = adminRoute<Ctx>(async (_req, ctx) => {
  const { key } = await ctx.params;
  const schema = schemaFor(key);
  const stored = await (await getStore()).getSetting(key);
  const parsed = schema.safeParse(stored ?? {});
  return NextResponse.json({ value: parsed.success ? parsed.data : stored });
});

export const PUT = adminRoute<Ctx>(async (req, ctx) => {
  const { key } = await ctx.params;
  const schema = schemaFor(key);
  const body = await readJson(req);
  const parsed = schema.safeParse(body.value);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.map(String).join(".") || "form"] ??= i.message;
    throw new HttpError(400, "Please fix the highlighted fields.", fieldErrors);
  }
  await (await getStore()).setSetting(key, parsed.data);
  await logActivity("Updated settings", "website_settings", key);
  revalidateSite();
  return NextResponse.json({ value: parsed.data });
});
