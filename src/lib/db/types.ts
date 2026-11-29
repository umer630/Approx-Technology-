import type { AdminCollection } from "@/lib/content/schemas";

/** All tables the store knows about. Internal tables are never exposed through generic admin CRUD. */
export type CollectionName = AdminCollection | "admin_sessions" | "login_attempts" | "activity";

export type Row = { id: string; createdAt: string; updatedAt: string } & Record<string, unknown>;

/**
 * Minimal persistence contract. Two implementations exist:
 *  - SupabaseStore (production: Postgres via the server-only service role key)
 *  - FileStore (local development / single-server hosting: JSON file on disk)
 */
export interface Store {
  readonly kind: "supabase" | "file";
  /** Whether data written now survives restarts/redeploys. */
  readonly persistent: boolean;
  list<T extends Row = Row>(collection: CollectionName): Promise<T[]>;
  get<T extends Row = Row>(collection: CollectionName, id: string): Promise<T | null>;
  insert<T extends Row = Row>(collection: CollectionName, data: Record<string, unknown>, id?: string): Promise<T>;
  update<T extends Row = Row>(collection: CollectionName, id: string, patch: Record<string, unknown>): Promise<T | null>;
  remove(collection: CollectionName, id: string): Promise<boolean>;
  /** Delete rows matching a predicate on a single field (used for session cleanup). */
  removeWhere(collection: CollectionName, field: string, value: string): Promise<void>;
  getSetting<T = unknown>(key: string): Promise<T | null>;
  setSetting(key: string, value: unknown): Promise<void>;
  /** Media file storage. Returns a public URL. */
  saveFile(path: string, data: Uint8Array, contentType: string): Promise<string>;
  deleteFile(url: string): Promise<void>;
}
