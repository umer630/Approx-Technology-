"use client";

import {
  Archive,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getModule, type ColumnDef, type ModuleDef } from "@/lib/admin/modules";
import { formatMoney } from "@/lib/pricing";
import { adminFetch, ApiError } from "./api";
import { FieldInput, type ProductOption } from "./FieldInput";
import { Badge, Button, ConfirmDialog, EmptyState, Modal, PageHeader } from "./ui";
import { useToast } from "./Toast";
import { RequestDetail, MessageDetail } from "./SubmissionDetail";

type Row = Record<string, unknown> & { id: string; createdAt: string; updatedAt: string };
type ListResponse = { items: Row[]; total: number; totalAll: number; page: number; pages: number; pageSize: number };

function fmtDate(v: unknown) {
  if (typeof v !== "string") return "";
  const d = new Date(v);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) + ", " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function Cell({ col, row, products }: { col: ColumnDef; row: Row; products: Map<string, string> }) {
  const v = row[col.key];
  switch (col.type) {
    case "badge":
      return v ? <Badge value={String(v)} /> : null;
    case "bool":
      return v ? <Check className="h-4 w-4 text-brand-600" aria-label="Yes" /> : <X className="h-4 w-4 text-ink-300" aria-label="No" />;
    case "date":
      return <span className="whitespace-nowrap text-ink-500">{fmtDate(v)}</span>;
    case "money": {
      if (v && typeof v === "object" && "min" in (v as object)) {
        const e = v as { min: number; max: number; currency: string };
        return <span className="whitespace-nowrap">{formatMoney(e.min, e.currency)} – {Math.round(e.max).toLocaleString("en-US")}</span>;
      }
      return <span className="whitespace-nowrap">{typeof v === "number" ? formatMoney(v) : ""}</span>;
    }
    case "image":
      return (
        <span className="grid h-10 w-14 place-items-center overflow-hidden rounded-md border border-ink-100 bg-ink-50">
          {typeof v === "string" && v ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v} alt="" className="h-full w-full object-cover" />
          ) : null}
        </span>
      );
    case "product":
      return <span>{typeof v === "string" && v ? (products.get(v) ?? "—") : "—"}</span>;
    case "order":
      return <span className="tabular-nums text-ink-500">{String(v ?? "")}</span>;
    default:
      return <span className="line-clamp-2">{v == null ? "" : String(v)}</span>;
  }
}

export function ResourceManager({ moduleKey, embedded = false }: { moduleKey: string; embedded?: boolean }) {
  const mod = getModule(moduleKey) as ModuleDef;
  const toast = useToast();
  const searchParams = useSearchParams();

  const [data, setData] = useState<ListResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(() => {
    const initial = searchParams.get("status") ?? "";
    return mod.filter?.options.includes(initial) ? initial : "";
  });
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<ProductOption[]>([]);

  const [editing, setEditing] = useState<Row | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<{ row: Row; mode: "delete" | "archive" } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p.name])), [products]);
  const needsProducts = mod.fields.some((f) => f.type === "product") || mod.columns.some((c) => c.type === "product");

  useEffect(() => {
    const t = window.setTimeout(() => {
      setQuery(q.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [q]);

  const [nonce, setNonce] = useState(0);
  const requestUrl = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "25" });
    if (query) params.set("q", query);
    if (filter && mod.filter) {
      params.set("filterField", mod.filter.field);
      params.set("filterValue", filter);
    }
    return `/api/admin/c/${mod.collection}?${params}`;
  }, [page, query, filter, mod.collection, mod.filter]);
  const [loadedUrl, setLoadedUrl] = useState("");
  const loading = loadedUrl !== `${requestUrl}#${nonce}`;

  useEffect(() => {
    let cancelled = false;
    const key = `${requestUrl}#${nonce}`;
    adminFetch<ListResponse>(requestUrl)
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setLoadError("");
        setLoadedUrl(key);
      })
      .catch((e) => {
        if (cancelled) return;
        setLoadError((e as Error).message);
        setLoadedUrl(key);
      });
    return () => {
      cancelled = true;
    };
  }, [requestUrl, nonce]);

  const load = useCallback(async () => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (!needsProducts) return;
    adminFetch<{ items: Row[] }>("/api/admin/c/products?pageSize=200&sort=displayOrder&dir=asc")
      .then((r) => setProducts(r.items.map((p) => ({ id: p.id, name: String(p.name) }))))
      .catch(() => undefined);
  }, [needsProducts]);

  function openEdit(row: Row) {
    setEditing(row);
    setIsNew(false);
    setValues({ ...row });
    setErrors({});
    // Opening a new message marks it as read.
    if (mod.collection === "contact_messages" && row.status === "new") void patch(row, { status: "read" }, true);
  }

  function openCreate() {
    setEditing({ id: "", createdAt: "", updatedAt: "" });
    setIsNew(true);
    setValues({ ...mod.defaults });
    setErrors({});
  }

  const close = () => {
    setEditing(null);
    setErrors({});
  };

  async function save(overrides: Record<string, unknown> = {}) {
    setSaving(true);
    setErrors({});
    try {
      const payload: Record<string, unknown> = {};
      const merged = { ...values, ...overrides };
      for (const f of mod.fields) if (f.name in merged) payload[f.name] = merged[f.name];
      if (isNew) {
        await adminFetch(`/api/admin/c/${mod.collection}`, { method: "POST", json: payload });
        toast("success", `${mod.singular} created`);
      } else {
        await adminFetch(`/api/admin/c/${mod.collection}/${editing!.id}`, { method: "PATCH", json: payload });
        toast("success", "Changes saved");
      }
      close();
      await load();
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrors(e.fieldErrors);
      toast("error", (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function patch(row: Row, change: Record<string, unknown>, silent = false) {
    setBusy(row.id);
    try {
      await adminFetch(`/api/admin/c/${mod.collection}/${row.id}`, { method: "PATCH", json: change });
      if (!silent) toast("success", "Updated");
      await load();
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  // Deep link: /admin/requests?open=<id>
  const openId = searchParams.get("open");
  useEffect(() => {
    if (!openId || embedded) return;
    adminFetch<{ item: Row }>(`/api/admin/c/${mod.collection}/${openId}`)
      .then((r) => openEdit(r.item))
      .catch(() => toast("error", "That item could not be found."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  async function doConfirm() {
    if (!confirm) return;
    const { row, mode } = confirm;
    setBusy(row.id);
    try {
      if (mode === "delete") {
        await adminFetch(`/api/admin/c/${mod.collection}/${row.id}`, { method: "DELETE" });
        toast("success", `${mod.singular} deleted`);
      } else if (mod.archiveValue) {
        await adminFetch(`/api/admin/c/${mod.collection}/${row.id}`, { method: "PATCH", json: { [mod.archiveValue.field]: mod.archiveValue.value } });
        toast("success", mod.archiveValue.value === "archived" ? "Archived" : "Unpublished");
      }
      setConfirm(null);
      if (editing?.id === row.id) close();
      await load();
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function move(row: Row, dir: -1 | 1) {
    if (!mod.orderField || !data) return;
    const idx = data.items.findIndex((r) => r.id === row.id);
    const other = data.items[idx + dir];
    if (!other) return;
    const a = Number(row[mod.orderField] ?? 0);
    let b = Number(other[mod.orderField] ?? 0);
    if (a === b) b = a + dir;
    setBusy(row.id);
    try {
      await adminFetch(`/api/admin/c/${mod.collection}/${row.id}`, { method: "PATCH", json: { [mod.orderField]: b } });
      await adminFetch(`/api/admin/c/${mod.collection}/${other.id}`, { method: "PATCH", json: { [mod.orderField]: a } });
      await load();
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const rows = data?.items ?? [];
  const canReorder = Boolean(mod.orderField) && !query && !filter && mod.sort.field === mod.orderField;
  const visibleFields = mod.fields.filter((f) => !f.showIf || f.showIf(values));
  const isPublished = (r: Row) => mod.publishField && r[mod.publishField] === "published";
  const folder = mod.key;

  const rowActions = (r: Row) => (
    <div className="flex flex-wrap items-center justify-end gap-1">
      {mod.quickActions
        ?.filter((a) => !a.when || a.when(r))
        .map((a) => (
          <Button key={a.label} variant={a.tone === "primary" ? "primary" : "secondary"} className="!px-2.5 !py-1 text-xs" onClick={() => patch(r, a.patch)} disabled={busy === r.id}>
            {a.label}
          </Button>
        ))}
      {mod.publishField && (
        <Button className="!px-2.5 !py-1 text-xs" onClick={() => patch(r, { [mod.publishField!]: isPublished(r) ? "unpublished" : "published" })} disabled={busy === r.id} title={isPublished(r) ? "Unpublish" : "Publish"}>
          {isPublished(r) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {isPublished(r) ? "Unpublish" : "Publish"}
        </Button>
      )}
      {"active" in r && (
        <Button className="!px-2.5 !py-1 text-xs" onClick={() => patch(r, { active: !r.active })} disabled={busy === r.id}>
          {r.active ? "Disable" : "Enable"}
        </Button>
      )}
      <Button variant="ghost" className="!px-2 !py-1" onClick={() => openEdit(r)} aria-label={mod.detail ? "View" : "Edit"} title={mod.detail ? "View" : "Edit"}>
        {mod.detail ? <Eye className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
      </Button>
      {mod.archiveValue && mod.archiveValue.value === "archived" && r[mod.archiveValue.field] !== "archived" && (
        <Button variant="ghost" className="!px-2 !py-1" onClick={() => setConfirm({ row: r, mode: "archive" })} aria-label="Archive" title="Archive">
          <Archive className="h-4 w-4" />
        </Button>
      )}
      {mod.canDelete && (
        <Button variant="ghost" className="!px-2 !py-1 text-red-600 hover:!bg-red-50" onClick={() => setConfirm({ row: r, mode: "delete" })} aria-label="Delete" title="Delete">
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );

  return (
    <div>
      {!embedded ? (
        <PageHeader
          title={mod.title}
          description={mod.description}
          actions={
            mod.canCreate && (
              <Button variant="primary" onClick={openCreate}>
                <Plus className="h-4 w-4" /> Add {mod.singular}
              </Button>
            )
          }
        />
      ) : (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <p className="max-w-2xl text-sm text-ink-500">{mod.description}</p>
          {mod.canCreate && (
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add {mod.singular}
            </Button>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input className="field !py-2 !pl-9 text-sm" placeholder={`Search ${mod.title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        </div>
        {mod.filter && (
          <select className="field !w-full !py-2 text-sm sm:!w-56" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} aria-label={`Filter by ${mod.filter.label}`}>
            <option value="">All {mod.filter.label.toLowerCase()}</option>
            {mod.filter.options.map((o) => (
              <option key={o} value={o}>
                {mod.filter!.labels?.[o] ?? o}
              </option>
            ))}
          </select>
        )}
      </div>

      {loadError ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {loadError} <button className="ml-2 font-semibold underline" onClick={() => load()}>Retry</button>
        </div>
      ) : loading && !data ? (
        <div className="grid place-items-center rounded-2xl border border-ink-200 bg-white py-20 text-ink-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          title={query || filter ? "No matching items" : `No ${mod.title.toLowerCase()} yet`}
          text={query || filter ? "Try a different search or filter." : mod.canCreate ? `Create your first ${mod.singular.toLowerCase()}.` : "New submissions will appear here."}
          action={mod.canCreate && !query && !filter ? <Button variant="primary" onClick={openCreate}><Plus className="h-4 w-4" /> Add {mod.singular}</Button> : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className={`hidden overflow-hidden rounded-2xl border border-ink-200 bg-white md:block ${loading ? "opacity-60" : ""}`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink-100 bg-ink-50/70 text-xs font-semibold uppercase tracking-wide text-ink-500">
                <tr>
                  {canReorder && <th className="w-16 px-3 py-3"><span className="sr-only">Reorder</span></th>}
                  {mod.columns.map((c) => (
                    <th key={c.key} className="px-4 py-3">{c.label}</th>
                  ))}
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((r, i) => (
                  <tr key={r.id} className="align-middle hover:bg-ink-50/50">
                    {canReorder && (
                      <td className="px-3 py-2">
                        <div className="flex flex-col">
                          <button type="button" aria-label="Move up" disabled={i === 0 || busy === r.id} onClick={() => move(r, -1)} className="rounded p-0.5 text-ink-400 hover:text-brand-700 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                          <button type="button" aria-label="Move down" disabled={i === rows.length - 1 || busy === r.id} onClick={() => move(r, 1)} className="rounded p-0.5 text-ink-400 hover:text-brand-700 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                        </div>
                      </td>
                    )}
                    {mod.columns.map((c, ci) => (
                      <td key={c.key} className={`px-4 py-3 ${ci === (mod.columns[0]?.type === "image" ? 1 : 0) ? "font-semibold text-ink-900" : "text-ink-700"}`}>
                        {ci === (mod.columns[0]?.type === "image" ? 1 : 0) ? (
                          <button type="button" className="text-left hover:text-brand-700" onClick={() => openEdit(r)}>
                            <Cell col={c} row={r} products={productMap} />
                          </button>
                        ) : (
                          <Cell col={c} row={r} products={productMap} />
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-2">{rowActions(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {rows.map((r) => (
              <li key={r.id} className="rounded-2xl border border-ink-200 bg-white p-4">
                <button type="button" className="w-full text-left" onClick={() => openEdit(r)}>
                  <p className="font-semibold text-ink-900">{String(r[mod.titleField] ?? "Untitled")}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-500">
                    {mod.columns.slice(1).map((c) => (
                      <span key={c.key} className="flex items-center gap-1">
                        <span className="text-ink-400">{c.label}:</span> <Cell col={c} row={r} products={productMap} />
                      </span>
                    ))}
                  </div>
                </button>
                <div className="mt-3 border-t border-ink-100 pt-3">{rowActions(r)}</div>
              </li>
            ))}
          </ul>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between text-sm text-ink-500">
            <span>
              {data!.total} {data!.total === 1 ? "item" : "items"}
              {data!.total !== data!.totalAll && ` (of ${data!.totalAll})`}
            </span>
            {data!.pages > 1 && (
              <div className="flex items-center gap-2">
                <Button className="!px-2 !py-1" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
                <span>Page {data!.page} of {data!.pages}</span>
                <Button className="!px-2 !py-1" disabled={page >= data!.pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Edit / create */}
      <Modal
        open={Boolean(editing)}
        onClose={close}
        title={isNew ? `Add ${mod.singular}` : mod.detail ? `${mod.singular} details` : `Edit ${mod.singular}`}
        size={mod.detail ? "lg" : "lg"}
        footer={
          <>
            {!isNew && mod.canDelete && editing && (
              <Button variant="ghost" className="mr-auto text-red-600 hover:!bg-red-50" onClick={() => setConfirm({ row: editing, mode: "delete" })}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            )}
            <Button onClick={close}>Cancel</Button>
            {mod.publishField && (
              <Button
                onClick={() => save({ [mod.publishField!]: "published" })}
                disabled={saving}
              >
                Save &amp; publish
              </Button>
            )}
            <Button variant="primary" onClick={() => save()} loading={saving}>
              {isNew ? `Create ${mod.singular.toLowerCase()}` : "Save changes"}
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-6">
            {mod.detail === "request" && <RequestDetail row={editing} />}
            {mod.detail === "message" && <MessageDetail row={editing} />}
            {errors.form && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errors.form}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              {visibleFields.map((f) => (
                <div key={f.name} className={f.wide || f.type === "textarea" || f.type === "images" || f.type === "icon" ? "sm:col-span-2" : ""}>
                  <FieldInput
                    field={f}
                    value={values[f.name]}
                    onChange={(v) => setValues((prev) => ({ ...prev, [f.name]: v }))}
                    error={errors[f.name]}
                    products={products}
                    folder={folder}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.mode === "delete" ? `Delete ${mod.singular.toLowerCase()}?` : `Archive ${mod.singular.toLowerCase()}?`}
        confirmLabel={confirm?.mode === "delete" ? "Delete permanently" : "Archive"}
        message={
          confirm?.mode === "delete" ? (
            <>
              <strong>{String(confirm.row[mod.titleField] ?? "This item")}</strong> will be permanently deleted. This cannot be undone.
              {mod.publishField && " Tip: you can Unpublish instead to hide it from the website but keep it."}
              {mod.archiveValue?.value === "archived" && " Tip: Archive keeps the record but hides it from active lists."}
            </>
          ) : (
            <>
              <strong>{String(confirm?.row[mod.titleField] ?? "This item")}</strong> will be marked as archived. You can change its status again later.
            </>
          )
        }
        onConfirm={doConfirm}
        onCancel={() => setConfirm(null)}
        loading={Boolean(confirm && busy === confirm.row.id)}
      />
    </div>
  );
}
