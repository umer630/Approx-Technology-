import { promises as fs } from "node:fs";
import path from "node:path";
import { getStore } from "@/lib/db";
import type { FileStore } from "@/lib/db/file-store";

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

/** Serves files uploaded through the admin when the local file store is in use (Supabase serves its own). */
export async function GET(req: Request, ctx: RouteContext<"/media/[...path]">) {
  const s = await getStore();
  if (s.kind !== "file") return new Response("Not found", { status: 404 });
  const store = s as FileStore;
  const { path: parts } = await ctx.params;
  const base = path.resolve(store.uploadsDir);
  const target = path.resolve(base, ...parts);
  if (!target.startsWith(base + path.sep)) return new Response("Not found", { status: 404 });
  const type = TYPES[path.extname(target).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const stat = await fs.stat(target);
    const range = req.headers.get("range");
    const headers: Record<string, string> = {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Accept-Ranges": "bytes",
    };
    // Range support so videos can seek.
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      const start = m?.[1] ? Number(m[1]) : 0;
      const end = m?.[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1;
      if (start >= stat.size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${stat.size}` } });
      const fh = await fs.open(target, "r");
      const buf = Buffer.alloc(end - start + 1);
      await fh.read(buf, 0, buf.length, start);
      await fh.close();
      return new Response(buf, { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${stat.size}`, "Content-Length": String(buf.length) } });
    }
    const data = await fs.readFile(target);
    return new Response(data, { headers: { ...headers, "Content-Length": String(stat.size) } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
