import "server-only";
import { z } from "zod";
import {
  ADMIN_COLLECTIONS,
  COLLECTION_SCHEMAS,
  CREATABLE_COLLECTIONS,
  slugify,
  type AdminCollection,
} from "@/lib/content/schemas";
import { getStore, type Row } from "@/lib/db";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors?: Record<string, string>,
  ) {
    super(message);
  }
}

export function assertCollection(name: string): AdminCollection {
  if (!(ADMIN_COLLECTIONS as string[]).includes(name)) throw new HttpError(404, "Unknown collection");
  return name as AdminCollection;
}

function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "form";
    out[key] ??= issue.message;
  }
  return out;
}

const SLUGGED: AdminCollection[] = ["products", "case_studies"];

/** Validate a full record for a collection, filling defaults; strips unknown keys. */
async function validate(collection: AdminCollection, input: Record<string, unknown>, selfId?: string) {
  const data = { ...input };
  if (SLUGGED.includes(collection)) {
    if (!data.slug || typeof data.slug !== "string" || !data.slug.trim()) data.slug = slugify(String(data.name ?? ""));
  }
  const schema = COLLECTION_SCHEMAS[collection] as unknown as z.ZodObject<z.ZodRawShape>;
  const parsed = schema.safeParse(data);
  if (!parsed.success) throw new HttpError(400, "Please fix the highlighted fields.", zodFieldErrors(parsed.error));
  const value = parsed.data as Record<string, unknown>;

  if (SLUGGED.includes(collection)) {
    const store = await getStore();
    const clash = (await store.list(collection)).find((r) => r.slug === value.slug && r.id !== selfId);
    if (clash) throw new HttpError(400, "This URL slug is already used.", { slug: "This slug is already used by another item." });
  }
  return value;
}

export type ListQuery = {
  q?: string;
  searchFields?: string[];
  filterField?: string;
  filterValue?: string;
  sort?: string;
  dir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
};

export async function listRecords(collection: AdminCollection, query: ListQuery) {
  const store = await getStore();
  let rows = await store.list(collection);
  const totalAll = rows.length;

  if (query.filterField && query.filterValue) {
    rows = rows.filter((r) => String(r[query.filterField!]) === query.filterValue);
  }
  if (query.q) {
    const needle = query.q.toLowerCase();
    const fields = query.searchFields?.length ? query.searchFields : Object.keys(rows[0] ?? {});
    rows = rows.filter((r) => fields.some((f) => String(r[f] ?? "").toLowerCase().includes(needle)));
  }
  const sort = query.sort || "createdAt";
  const dir = query.dir === "asc" ? 1 : -1;
  rows.sort((a, b) => {
    const av = a[sort];
    const bv = b[sort];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
    return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
  });

  const pageSize = Math.min(Math.max(query.pageSize ?? 25, 1), 200);
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(query.page ?? 1, 1), pages);
  return { items: rows.slice((page - 1) * pageSize, page * pageSize), total, totalAll, page, pages, pageSize };
}

export async function createRecord(collection: AdminCollection, body: Record<string, unknown>): Promise<Row> {
  if (!CREATABLE_COLLECTIONS.includes(collection)) throw new HttpError(405, "Items in this section are created by website visitors.");
  const value = await validate(collection, body);
  const store = await getStore();
  return store.insert(collection, value);
}

export async function updateRecord(collection: AdminCollection, id: string, patch: Record<string, unknown>): Promise<Row> {
  const store = await getStore();
  const existing = await store.get(collection, id);
  if (!existing) throw new HttpError(404, "Item not found");
  const schema = COLLECTION_SCHEMAS[collection] as unknown as z.ZodObject<z.ZodRawShape>;
  const keys = Object.keys(schema.shape);
  const merged: Record<string, unknown> = {};
  for (const k of keys) if (k in existing) merged[k] = existing[k];
  for (const k of keys) if (k in patch) merged[k] = patch[k];
  const value = await validate(collection, merged, id);
  const updated = await store.update(collection, id, value);
  if (!updated) throw new HttpError(404, "Item not found");
  return updated;
}

export async function deleteRecord(collection: AdminCollection, id: string): Promise<Row> {
  const store = await getStore();
  const existing = await store.get(collection, id);
  if (!existing) throw new HttpError(404, "Item not found");
  if (collection === "media" && typeof existing.url === "string") await store.deleteFile(existing.url);
  await store.remove(collection, id);
  return existing;
}
