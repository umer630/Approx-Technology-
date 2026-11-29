import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { CollectionName, Row, Store } from "./types";

type DbShape = { collections: Partial<Record<CollectionName, Row[]>>; settings: Record<string, unknown> };

/**
 * JSON-file store for local development and single-server deployments.
 * Writes are serialised through a promise chain and committed atomically
 * (write temp file + rename) so a crash never leaves a half-written database.
 */
export class FileStore implements Store {
  readonly kind = "file" as const;
  readonly persistent: boolean;
  private readonly file: string;
  readonly uploadsDir: string;
  private cache: DbShape | null = null;
  private cacheMtime = 0;
  private chain: Promise<unknown> = Promise.resolve();

  constructor(dataDir: string, persistent: boolean) {
    this.file = path.join(dataDir, "db.json");
    this.uploadsDir = path.join(dataDir, "uploads");
    this.persistent = persistent;
  }

  /** Loads the database, re-reading the file if another instance/process changed it. */
  private async load(): Promise<DbShape> {
    let mtime = 0;
    try {
      mtime = (await fs.stat(this.file)).mtimeMs;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }
    if (this.cache && mtime === this.cacheMtime) return this.cache;
    if (!mtime) {
      this.cache ??= { collections: {}, settings: {} };
      return this.cache;
    }
    const raw = await fs.readFile(this.file, "utf8");
    const parsed = JSON.parse(raw) as DbShape;
    this.cache = { collections: parsed.collections ?? {}, settings: parsed.settings ?? {} };
    this.cacheMtime = mtime;
    return this.cache;
  }

  private async persist(db: DbShape) {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db), "utf8");
    await fs.rename(tmp, this.file);
    this.cacheMtime = (await fs.stat(this.file)).mtimeMs;
  }

  /** Run a mutation exclusively and persist the result. */
  private mutate<T>(fn: (db: DbShape) => T): Promise<T> {
    const run = this.chain.then(async () => {
      const db = await this.load();
      const result = fn(db);
      await this.persist(db);
      return result;
    });
    this.chain = run.catch(() => undefined);
    return run;
  }

  async list<T extends Row>(collection: CollectionName): Promise<T[]> {
    const db = await this.load();
    return structuredClone((db.collections[collection] ?? []) as T[]);
  }

  async get<T extends Row>(collection: CollectionName, id: string): Promise<T | null> {
    const db = await this.load();
    const row = (db.collections[collection] ?? []).find((r) => r.id === id);
    return row ? (structuredClone(row) as T) : null;
  }

  insert<T extends Row>(collection: CollectionName, data: Record<string, unknown>, id?: string): Promise<T> {
    return this.mutate((db) => {
      const now = new Date().toISOString();
      const row = { ...data, id: id ?? randomUUID(), createdAt: now, updatedAt: now } as Row;
      const rows = (db.collections[collection] ??= []);
      const existing = rows.findIndex((r) => r.id === row.id);
      if (existing >= 0) rows[existing] = row;
      else rows.push(row);
      return structuredClone(row) as T;
    });
  }

  update<T extends Row>(collection: CollectionName, id: string, patch: Record<string, unknown>): Promise<T | null> {
    return this.mutate((db) => {
      const rows = db.collections[collection] ?? [];
      const idx = rows.findIndex((r) => r.id === id);
      if (idx < 0) return null;
      const next = { ...rows[idx], ...patch, id, createdAt: rows[idx].createdAt, updatedAt: new Date().toISOString() };
      rows[idx] = next;
      return structuredClone(next) as T;
    });
  }

  remove(collection: CollectionName, id: string): Promise<boolean> {
    return this.mutate((db) => {
      const rows = db.collections[collection] ?? [];
      const before = rows.length;
      db.collections[collection] = rows.filter((r) => r.id !== id);
      return before !== db.collections[collection]!.length;
    });
  }

  async removeWhere(collection: CollectionName, field: string, value: string): Promise<void> {
    await this.mutate((db) => {
      db.collections[collection] = (db.collections[collection] ?? []).filter((r) => r[field] !== value);
    });
  }

  async getSetting<T>(key: string): Promise<T | null> {
    const db = await this.load();
    return key in db.settings ? (structuredClone(db.settings[key]) as T) : null;
  }

  async setSetting(key: string, value: unknown): Promise<void> {
    await this.mutate((db) => {
      db.settings[key] = value;
    });
  }

  async saveFile(relPath: string, data: Uint8Array, contentType?: string): Promise<string> {
    void contentType; // type is detected from the extension when served
    const safe = relPath.replace(/\\/g, "/").split("/").filter((p) => p && p !== "." && p !== "..").join("/");
    const target = path.join(this.uploadsDir, safe);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, data);
    return `/media/${safe}`;
  }

  async deleteFile(url: string): Promise<void> {
    if (!url.startsWith("/media/")) return;
    const rel = url.slice("/media/".length);
    const target = path.resolve(this.uploadsDir, rel);
    if (!target.startsWith(path.resolve(this.uploadsDir) + path.sep)) return;
    await fs.rm(target, { force: true });
  }
}
