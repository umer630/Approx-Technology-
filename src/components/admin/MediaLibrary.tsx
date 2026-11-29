"use client";

import { Copy, Film, Loader2, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { adminFetch } from "./api";
import { uploadFile } from "./FieldInput";
import { Button, ConfirmDialog, EmptyState, PageHeader } from "./ui";
import { useToast } from "./Toast";

type Media = { id: string; name: string; url: string; type: string; size: number; folder: string; createdAt: string };

export function MediaLibrary() {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Media[] | null>(null);
  const [type, setType] = useState("");
  const [uploading, setUploading] = useState(false);
  const [confirm, setConfirm] = useState<Media | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchItems = useCallback(() => {
    const q = new URLSearchParams({ pageSize: "200", sort: "createdAt", dir: "desc" });
    if (type) {
      q.set("filterField", "type");
      q.set("filterValue", type);
    }
    return adminFetch<{ items: Media[] }>(`/api/admin/c/media?${q}`).then((r) => r.items);
  }, [type]);

  const load = useCallback(async () => {
    try {
      setItems(await fetchItems());
    } catch (e) {
      toast("error", (e as Error).message);
      setItems([]);
    }
  }, [fetchItems, toast]);

  useEffect(() => {
    let cancelled = false;
    fetchItems()
      .then((list) => !cancelled && setItems(list))
      .catch((e) => {
        if (cancelled) return;
        toast("error", (e as Error).message);
        setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchItems, toast]);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    let ok = 0;
    for (const f of Array.from(files)) {
      try {
        await uploadFile(f, "library");
        ok++;
      } catch (e) {
        toast("error", `${f.name}: ${(e as Error).message}`);
      }
    }
    if (ok) toast("success", `${ok} file${ok > 1 ? "s" : ""} uploaded`);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
    await load();
  };

  const remove = async () => {
    if (!confirm) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/c/media/${confirm.id}`, { method: "DELETE" });
      toast("success", "File deleted");
      setConfirm(null);
      await load();
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Media"
        description="Images and videos for products, slides, case studies and logos. Images up to 8 MB (PNG, JPG, WebP, GIF, AVIF); videos up to 50 MB (MP4, WebM). For long videos, use YouTube or Vimeo links."
        actions={
          <>
            <input ref={fileRef} type="file" multiple hidden accept="image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm" onChange={(e) => onFiles(e.target.files)} />
            <Button variant="primary" onClick={() => fileRef.current?.click()} loading={uploading}>
              {!uploading && <Upload className="h-4 w-4" />} Upload files
            </Button>
          </>
        }
      />
      <div className="mb-4 flex gap-2">
        {[
          ["", "All"],
          ["image", "Images"],
          ["video", "Videos"],
        ].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setType(v!)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${type === v ? "bg-brand-600 text-white" : "border border-ink-200 bg-white text-ink-600"}`}>
            {l}
          </button>
        ))}
      </div>
      {items === null ? (
        <div className="grid place-items-center py-20 text-ink-400"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="No files yet" text="Upload images or videos to use them across the website." />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
              <div className="grid aspect-video place-items-center bg-ink-50">
                {m.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.name} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <Film className="h-8 w-8 text-ink-300" />
                )}
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-semibold text-ink-800" title={m.name}>{m.name}</p>
                <p className="text-xs text-ink-400">{(m.size / 1024 / 1024).toFixed(2)} MB · {m.folder}</p>
                <div className="mt-2 flex gap-1">
                  <Button
                    className="!px-2 !py-1 text-xs"
                    onClick={async () => {
                      const abs = m.url.startsWith("/") ? `${window.location.origin}${m.url}` : m.url;
                      await navigator.clipboard.writeText(abs).catch(() => undefined);
                      toast("success", "URL copied");
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy URL
                  </Button>
                  <Button variant="ghost" className="!px-2 !py-1 text-red-600 hover:!bg-red-50" onClick={() => setConfirm(m)} aria-label={`Delete ${m.name}`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(confirm)}
        title="Delete file?"
        message={<>Delete <strong>{confirm?.name}</strong>? Anything on the website still using this file will show a broken image.</>}
        onConfirm={remove}
        onCancel={() => setConfirm(null)}
        loading={deleting}
      />
    </div>
  );
}
