import { afterAll, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { FileStore } from "@/lib/db/file-store";

const dir = mkdtempSync(path.join(os.tmpdir(), "approx-test-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("FileStore", () => {
  it("supports CRUD and settings, persisting across instances", async () => {
    const a = new FileStore(dir, true);
    const row = await a.insert("products", { name: "X", status: "draft" });
    expect(row.id).toBeTruthy();
    const updated = await a.update("products", row.id, { status: "published" });
    expect(updated?.status).toBe("published");
    await a.setSetting("site", { companyName: "Approx" });

    // A second instance (e.g. another route bundle) sees the same data.
    const b = new FileStore(dir, true);
    expect((await b.get("products", row.id))?.status).toBe("published");
    expect(await b.getSetting("site")).toEqual({ companyName: "Approx" });

    // ...and writes from b are visible to a.
    await b.insert("leads", { name: "Lead" });
    expect((await a.list("leads")).length).toBe(1);

    expect(await a.remove("products", row.id)).toBe(true);
    expect(await a.get("products", row.id)).toBeNull();
  });

  it("serialises concurrent writes", async () => {
    const s = new FileStore(dir, true);
    await Promise.all(Array.from({ length: 20 }, (_, i) => s.insert("activity", { action: `a${i}` })));
    expect((await s.list("activity")).length).toBe(20);
  });

  it("refuses path traversal in uploads", async () => {
    const s = new FileStore(dir, true);
    const url = await s.saveFile("../../etc/evil.png", new Uint8Array([1, 2, 3]), "image/png");
    expect(url).toBe("/media/etc/evil.png");
  });
});
