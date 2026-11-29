import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CollectionName, Row, Store } from "./types";

const toSnake = (k: string) => k.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
const toCamel = (k: string) => k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

/** Nullable foreign keys: the app uses "" for "none", Postgres uses NULL. */
const NULLABLE_FKS = new Set(["product_id"]);

function rowToDb(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    const key = toSnake(k);
    out[key] = NULLABLE_FKS.has(key) && v === "" ? null : v;
  }
  return out;
}

function rowFromDb<T>(data: Record<string, unknown>): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    out[toCamel(k)] = NULLABLE_FKS.has(k) && v === null ? "" : typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v) && NUMERIC.has(k) ? Number(v) : v;
  }
  return out as T;
}

/** numeric columns, coerced defensively in case PostgREST returns them as strings. */
const NUMERIC = new Set(["price_min", "price_max", "recommended_from", "min", "max", "multiplier", "percent", "size"]);

/**
 * Postgres-backed store using Supabase. Uses the SERVICE ROLE key, which must
 * only ever exist in server environment variables. Row Level Security is
 * enabled on every table with no public policies (see supabase/schema.sql),
 * so the anon key cannot read customer submissions.
 */
export class SupabaseStore implements Store {
  readonly kind = "supabase" as const;
  readonly persistent = true;
  private readonly db: SupabaseClient;
  private readonly bucket: string;

  constructor(url: string, serviceKey: string, bucket = "media") {
    this.db = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
    this.bucket = bucket;
  }

  private fail(op: string, collection: string, error: { message: string }): never {
    throw new Error(`Database ${op} on "${collection}" failed: ${error.message}`);
  }

  async list<T extends Row>(collection: CollectionName): Promise<T[]> {
    const { data, error } = await this.db.from(collection).select("*").order("created_at", { ascending: true }).limit(5000);
    if (error) this.fail("list", collection, error);
    return (data ?? []).map((r) => rowFromDb<T>(r));
  }

  async get<T extends Row>(collection: CollectionName, id: string): Promise<T | null> {
    const { data, error } = await this.db.from(collection).select("*").eq("id", id).maybeSingle();
    if (error) this.fail("get", collection, error);
    return data ? rowFromDb<T>(data) : null;
  }

  async insert<T extends Row>(collection: CollectionName, values: Record<string, unknown>, id?: string): Promise<T> {
    const payload = rowToDb({ ...values, ...(id ? { id } : {}) });
    delete payload.created_at;
    delete payload.updated_at;
    const { data, error } = await this.db.from(collection).upsert(payload).select("*").single();
    if (error) this.fail("insert", collection, error);
    return rowFromDb<T>(data);
  }

  async update<T extends Row>(collection: CollectionName, id: string, patch: Record<string, unknown>): Promise<T | null> {
    const payload = rowToDb(patch);
    delete payload.id;
    delete payload.created_at;
    payload.updated_at = new Date().toISOString();
    const { data, error } = await this.db.from(collection).update(payload).eq("id", id).select("*").maybeSingle();
    if (error) this.fail("update", collection, error);
    return data ? rowFromDb<T>(data) : null;
  }

  async remove(collection: CollectionName, id: string): Promise<boolean> {
    const { error, count } = await this.db.from(collection).delete({ count: "exact" }).eq("id", id);
    if (error) this.fail("delete", collection, error);
    return (count ?? 0) > 0;
  }

  async removeWhere(collection: CollectionName, field: string, value: string): Promise<void> {
    const { error } = await this.db.from(collection).delete().eq(toSnake(field), value);
    if (error) this.fail("delete", collection, error);
  }

  async getSetting<T>(key: string): Promise<T | null> {
    const { data, error } = await this.db.from("website_settings").select("value").eq("key", key).maybeSingle();
    if (error) this.fail("get", "website_settings", error);
    return data ? (data.value as T) : null;
  }

  async setSetting(key: string, value: unknown): Promise<void> {
    const { error } = await this.db
      .from("website_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) this.fail("upsert", "website_settings", error);
  }

  async saveFile(path: string, data: Uint8Array, contentType: string): Promise<string> {
    const { error } = await this.db.storage.from(this.bucket).upload(path, data, { contentType, upsert: false });
    if (error) throw new Error(`Upload failed: ${error.message}`);
    return this.db.storage.from(this.bucket).getPublicUrl(path).data.publicUrl;
  }

  async deleteFile(url: string): Promise<void> {
    const marker = `/storage/v1/object/public/${this.bucket}/`;
    const idx = url.indexOf(marker);
    if (idx < 0) return;
    await this.db.storage.from(this.bucket).remove([decodeURIComponent(url.slice(idx + marker.length))]);
  }
}
