import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { adminRoute } from "@/lib/server/admin-route";
import { HttpError } from "@/lib/server/admin-crud";
import { getStore } from "@/lib/db";
import { logActivity } from "@/lib/server/activity";

const IMAGE_MAX = 8 * 1024 * 1024;
const VIDEO_MAX = 50 * 1024 * 1024;

/** Detect file type from magic bytes rather than trusting the browser-provided MIME type. SVG is rejected (can carry scripts). */
function sniff(b: Uint8Array): { ext: string; type: string; kind: "image" | "video" } | null {
  const at = (i: number, ...bytes: number[]) => bytes.every((x, j) => b[i + j] === x);
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return { ext: "png", type: "image/png", kind: "image" };
  if (at(0, 0xff, 0xd8, 0xff)) return { ext: "jpg", type: "image/jpeg", kind: "image" };
  if (at(0, 0x47, 0x49, 0x46, 0x38)) return { ext: "gif", type: "image/gif", kind: "image" };
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return { ext: "webp", type: "image/webp", kind: "image" };
  if (at(4, 0x66, 0x74, 0x79, 0x70)) {
    const brand = String.fromCharCode(...b.slice(8, 12));
    if (brand === "avif" || brand === "avis") return { ext: "avif", type: "image/avif", kind: "image" };
    return { ext: "mp4", type: "video/mp4", kind: "video" };
  }
  if (at(0, 0x1a, 0x45, 0xdf, 0xa3)) return { ext: "webm", type: "video/webm", kind: "video" };
  return null;
}

export const POST = adminRoute<unknown>(async (req) => {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > VIDEO_MAX + 1024 * 64) throw new HttpError(413, "File is too large (max 50 MB). For larger videos, paste a YouTube/Vimeo or hosted URL instead.");
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new HttpError(400, "Invalid upload");
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) throw new HttpError(400, "No file received");
  const folder = String(form.get("folder") || "general").replace(/[^a-z0-9-]/gi, "").slice(0, 40) || "general";
  const bytes = new Uint8Array(await file.arrayBuffer());
  const info = sniff(bytes);
  if (!info) throw new HttpError(415, "Unsupported file type. Use PNG, JPG, WebP, GIF, AVIF, MP4 or WebM.");
  if (info.kind === "image" && bytes.length > IMAGE_MAX) throw new HttpError(413, "Images must be 8 MB or smaller.");
  if (info.kind === "video" && bytes.length > VIDEO_MAX) throw new HttpError(413, "Videos must be 50 MB or smaller.");

  const now = new Date();
  const path = `${folder}/${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${info.ext}`;
  const store = await getStore();
  const url = await store.saveFile(path, bytes, info.type);
  const name = file.name.replace(/[^\w.\- ]+/g, "").slice(0, 200) || path;
  const media = await store.insert("media", { name, url, type: info.kind, size: bytes.length, alt: "", folder });
  await logActivity("Uploaded", "media", name);
  return NextResponse.json({ item: media }, { status: 201 });
});
