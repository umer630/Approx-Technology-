import "server-only";
import { revalidatePath } from "next/cache";
import { getStore } from "@/lib/db";

export async function logActivity(action: string, collection: string, label: string) {
  try {
    const store = await getStore();
    await store.insert("activity", { action, collection, label: label.slice(0, 200) });
    // Keep the activity log bounded.
    const all = await store.list<{ id: string; createdAt: string; updatedAt: string }>("activity");
    if (all.length > 300) {
      const old = all.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(0, all.length - 300);
      await Promise.all(old.map((r) => store.remove("activity", r.id)));
    }
  } catch (err) {
    console.error("[approx] activity log failed", err);
  }
}

/** Rebuild every public page so admin changes appear immediately. */
export function revalidateSite() {
  revalidatePath("/", "layout");
}
