"use client";

import { Film, FolderOpen, ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FieldDef } from "@/lib/admin/modules";
import { ICON_OPTIONS } from "@/lib/admin/modules";
import { DynamicIcon } from "@/components/ui/icons";
import { adminFetch } from "./api";
import { Button, Modal } from "./ui";
import { useToast } from "./Toast";

type MediaItem = { id: string; name: string; url: string; type: "image" | "video" | "other"; size: number };

export async function uploadFile(file: File, folder: string): Promise<MediaItem> {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  const res = await adminFetch<{ item: MediaItem }>("/api/admin/upload", { method: "POST", body: form });
  return res.item;
}

function isImageUrl(u: string) {
  return /\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(u) || u.includes("/storage/v1/object/public/");
}

export function MediaPicker({
  open,
  onClose,
  onPick,
  kind,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (url: string) => void;
  kind: "image" | "video";
}) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    adminFetch<{ items: MediaItem[] }>(`/api/admin/c/media?pageSize=200&sort=createdAt&dir=desc&filterField=type&filterValue=${kind}`)
      .then((res) => !cancelled && setItems(res.items))
      .catch(() => !cancelled && setItems([]));
    return () => {
      cancelled = true;
    };
  }, [open, kind]);

  return (
    <Modal open={open} onClose={onClose} title={kind === "image" ? "Choose an image" : "Choose a video"} size="lg">
      {items === null ? (
        <div className="grid place-items-center py-16 text-ink-500">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-500">No {kind}s in the media library yet. Use Upload instead.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => {
                  onPick(m.url);
                  onClose();
                }}
                className="group w-full overflow-hidden rounded-xl border border-ink-200 text-left hover:border-brand-400"
              >
                <span className="grid aspect-video place-items-center bg-ink-50">
                  {m.type === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <Film className="h-6 w-6 text-ink-400" />
                  )}
                </span>
                <span className="block truncate px-2 py-1.5 text-xs text-ink-600">{m.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

function MediaField({
  value,
  onChange,
  kind,
  id,
  folder,
}: {
  value: string;
  onChange: (v: string) => void;
  kind: "image" | "video";
  id: string;
  folder: string;
}) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [picking, setPicking] = useState(false);

  const onFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const item = await uploadFile(file, folder);
      onChange(item.url);
      toast("success", "Uploaded");
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-3">
        <div className="grid h-16 w-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-ink-200 bg-ink-50">
          {value && kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : value ? (
            <Film className="h-5 w-5 text-brand-600" />
          ) : kind === "image" ? (
            <ImageIcon className="h-5 w-5 text-ink-300" />
          ) : (
            <Film className="h-5 w-5 text-ink-300" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input
            id={id}
            className="field !py-2 text-sm"
            value={value}
            placeholder={kind === "image" ? "https://… or upload" : "MP4 URL, YouTube or Vimeo link, or upload"}
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="flex flex-wrap gap-1.5">
            <input
              ref={fileRef}
              type="file"
              hidden
              accept={kind === "image" ? "image/png,image/jpeg,image/webp,image/gif,image/avif" : "video/mp4,video/webm"}
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            <Button className="!px-2.5 !py-1.5 text-xs" onClick={() => fileRef.current?.click()} loading={uploading}>
              {!uploading && <Upload className="h-3.5 w-3.5" />} Upload
            </Button>
            <Button className="!px-2.5 !py-1.5 text-xs" onClick={() => setPicking(true)}>
              <FolderOpen className="h-3.5 w-3.5" /> Library
            </Button>
            {value && (
              <Button variant="ghost" className="!px-2.5 !py-1.5 text-xs" onClick={() => onChange("")}>
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </Button>
            )}
          </div>
        </div>
      </div>
      <MediaPicker open={picking} onClose={() => setPicking(false)} onPick={onChange} kind={kind} />
    </div>
  );
}

function ImagesField({ value, onChange, folder }: { value: string[]; onChange: (v: string[]) => void; folder: string }) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [picking, setPicking] = useState(false);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const added: string[] = [];
    for (const f of Array.from(files)) {
      try {
        added.push((await uploadFile(f, folder)).url);
      } catch (e) {
        toast("error", `${f.name}: ${(e as Error).message}`);
      }
    }
    onChange([...value, ...added]);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {value.map((u, i) => (
            <li key={`${u}-${i}`} className="group relative aspect-video overflow-hidden rounded-lg border border-ink-200 bg-ink-50">
              {isImageUrl(u) || u.startsWith("/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={u} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="block truncate p-2 text-xs">{u}</span>
              )}
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 rounded-md bg-white/90 p-1 text-red-600 opacity-0 shadow group-hover:opacity-100 focus:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-1.5">
        <input ref={fileRef} type="file" multiple hidden accept="image/png,image/jpeg,image/webp,image/gif,image/avif" onChange={(e) => onFiles(e.target.files)} />
        <Button className="!px-2.5 !py-1.5 text-xs" onClick={() => fileRef.current?.click()} loading={uploading}>
          {!uploading && <Upload className="h-3.5 w-3.5" />} Upload images
        </Button>
        <Button className="!px-2.5 !py-1.5 text-xs" onClick={() => setPicking(true)}>
          <FolderOpen className="h-3.5 w-3.5" /> Add from library
        </Button>
      </div>
      <MediaPicker open={picking} onClose={() => setPicking(false)} onPick={(u) => onChange([...value, u])} kind="image" />
    </div>
  );
}

export type ProductOption = { id: string; name: string };

export function FieldInput({
  field,
  value,
  onChange,
  error,
  products,
  folder,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
  error?: string;
  products: ProductOption[];
  folder: string;
}) {
  const id = `f-${field.name}`;
  const common = {
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-err` : field.help ? `${id}-help` : undefined,
  };
  let control: React.ReactNode;
  const str = typeof value === "string" ? value : value == null ? "" : String(value);

  switch (field.type) {
    case "textarea":
      control = <textarea {...common} className="field text-sm" rows={field.rows ?? 4} value={str} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} />;
      break;
    case "number":
    case "money":
      control = (
        <input
          {...common}
          className="field text-sm"
          type="number"
          step={field.type === "money" ? 1000 : "any"}
          min={0}
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        />
      );
      break;
    case "select":
      control = (
        <select {...common} className="field text-sm" value={str} onChange={(e) => onChange(e.target.value)}>
          {(field.options ?? []).map((o) => (
            <option key={o} value={o}>
              {field.optionLabels?.[o] ?? o}
            </option>
          ))}
        </select>
      );
      break;
    case "boolean":
      return (
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-ink-200 bg-white px-3.5 py-3 text-sm font-medium text-ink-800">
          <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          {field.label}
        </label>
      );
    case "list":
      control = (
        <textarea
          {...common}
          className="field text-sm"
          rows={field.rows ?? 4}
          value={Array.isArray(value) ? value.join("\n") : str}
          onChange={(e) => onChange(e.target.value.split("\n").map((s) => s.trimStart()))}
          onBlur={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))}
          placeholder="One item per line"
        />
      );
      break;
    case "image":
    case "video":
      control = <MediaField id={id} value={str} onChange={onChange} kind={field.type} folder={folder} />;
      break;
    case "images":
      control = <ImagesField value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} folder={folder} />;
      break;
    case "icon":
      control = (
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={field.label}>
          {ICON_OPTIONS.map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={value === name}
              title={name}
              onClick={() => onChange(name)}
              className={`grid h-9 w-9 place-items-center rounded-lg border transition ${value === name ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-500 hover:border-ink-300"}`}
            >
              <DynamicIcon name={name} className="h-4 w-4" />
            </button>
          ))}
        </div>
      );
      break;
    case "product":
      control = (
        <select {...common} className="field text-sm" value={str} onChange={(e) => onChange(e.target.value)}>
          <option value="">— None —</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      );
      break;
    default:
      control = (
        <input
          {...common}
          className="field text-sm"
          type={field.type === "email" ? "email" : field.type === "url" ? "text" : "text"}
          value={str}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      {control}
      {error ? (
        <p id={`${id}-err`} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : field.help ? (
        <p id={`${id}-help`} className="mt-1 text-xs text-ink-400">
          {field.help}
        </p>
      ) : null}
    </div>
  );
}
