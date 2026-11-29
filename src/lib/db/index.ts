import "server-only";
import path from "node:path";
import os from "node:os";
import { FileStore } from "./file-store";
import { SupabaseStore } from "./supabase-store";
import type { Store } from "./types";
import { COLLECTION_SCHEMAS, SETTINGS_SCHEMAS, type AdminCollection } from "@/lib/content/schemas";
import * as seed from "@/lib/content/seed";

export type { Store, Row, CollectionName } from "./types";

// Shared across all route bundles in the same process (Next.js may load this module more than once).
const g = globalThis as typeof globalThis & { __approxStore?: Store; __approxSeeding?: Promise<void> | null };

function createStore(): Store {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) return new SupabaseStore(url, key, process.env.SUPABASE_STORAGE_BUCKET || "media");

  // Serverless platforms have a read-only / ephemeral filesystem: fall back to /tmp and flag it as non-persistent.
  const serverless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const dataDir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : serverless
      ? path.join(os.tmpdir(), "approx-data")
      : path.join(process.cwd(), ".data");
  if (serverless) {
    console.warn(
      "[approx] SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set. Using a temporary file store; admin changes will NOT persist. Configure Supabase for production.",
    );
  }
  return new FileStore(dataDir, !serverless);
}

const SEED_COLLECTIONS: [AdminCollection, { id: string }[]][] = [
  ["products", seed.seedProducts],
  ["hero_slides", seed.seedHeroSlides],
  ["videos", seed.seedVideos],
  ["facilities", seed.seedFacilities],
  ["solutions", seed.seedSolutions],
  ["packages", seed.seedPackages],
  ["pricing_rules", seed.seedPricingRules],
  ["case_studies", seed.seedCaseStudies],
];

/** Writes starter content once. A `seeded` marker prevents re-seeding after the admin deletes items. */
async function ensureSeeded(s: Store) {
  if (await s.getSetting("seeded")) return;
  for (const [collection, rows] of SEED_COLLECTIONS) {
    const existing = await s.list(collection);
    if (existing.length > 0) continue;
    const schema = COLLECTION_SCHEMAS[collection];
    for (const { id, ...data } of rows) {
      await s.insert(collection, schema.parse(data) as Record<string, unknown>, id);
    }
  }
  const settingsSeed = { site: seed.seedSiteSettings, homepage: seed.seedHomepageSettings, pricing: seed.seedPricingSettings };
  for (const key of Object.keys(SETTINGS_SCHEMAS) as (keyof typeof SETTINGS_SCHEMAS)[]) {
    if ((await s.getSetting(key)) == null) await s.setSetting(key, SETTINGS_SCHEMAS[key].parse(settingsSeed[key]));
  }
  await s.setSetting("seeded", { at: new Date().toISOString() });
}

export async function getStore(): Promise<Store> {
  g.__approxStore ??= createStore();
  const store = g.__approxStore;
  if (!g.__approxSeeding) {
    g.__approxSeeding = ensureSeeded(store).catch((err) => {
      g.__approxSeeding = null;
      throw err;
    });
  }
  await g.__approxSeeding;
  return store;
}

/** Storage info for the admin dashboard (no secrets). */
export async function getStorageInfo() {
  const s = await getStore();
  return { kind: s.kind, persistent: s.persistent };
}
