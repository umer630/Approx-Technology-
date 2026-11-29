"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "./api";
import { Badge, Button, PageHeader } from "./ui";
import { useToast } from "./Toast";

const SECTIONS: { key: string; label: string; manage?: string }[] = [
  { key: "hero", label: "Hero product carousel", manage: "/admin/hero-slides" },
  { key: "highlights", label: "Highlights strip" },
  { key: "products", label: "Our Products", manage: "/admin/products" },
  { key: "videos", label: "Video showcase", manage: "/admin/videos" },
  { key: "facilities", label: "Our Facilities", manage: "/admin/facilities" },
  { key: "solutions", label: "Solutions", manage: "/admin/solutions" },
  { key: "process", label: "How We Work" },
  { key: "why", label: "Why Approx Technology (About)" },
  { key: "technology", label: "Technology / capabilities" },
  { key: "caseStudies", label: "Case studies", manage: "/admin/case-studies" },
  { key: "builder", label: "Custom package builder", manage: "/admin/pricing" },
  { key: "cta", label: "Call to action (Have an Idea?)" },
  { key: "contact", label: "Contact section" },
];

type Homepage = { sections: Record<string, boolean>; heroAutoplaySeconds: number };
type Product = { id: string; name: string; status: string; showOnHomepage: boolean; featured: boolean; displayOrder: number };
type Slide = { id: string; title: string; active: boolean; displayOrder: number };

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-brand-600" : "bg-ink-200"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export function HomepageControl() {
  const toast = useToast();
  const [home, setHome] = useState<Homepage | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [saving, setSaving] = useState(false);

  const fetchLists = useCallback(
    () =>
      Promise.all([
        adminFetch<{ items: Product[] }>("/api/admin/c/products?pageSize=200&sort=displayOrder&dir=asc"),
        adminFetch<{ items: Slide[] }>("/api/admin/c/hero_slides?pageSize=200&sort=displayOrder&dir=asc"),
      ]),
    [],
  );
  const loadLists = useCallback(async () => {
    const [p, s] = await fetchLists();
    setProducts(p.items);
    setSlides(s.items);
  }, [fetchLists]);

  useEffect(() => {
    adminFetch<{ value: Homepage }>("/api/admin/settings/homepage")
      .then((r) => setHome(r.value))
      .catch((e) => toast("error", (e as Error).message));
    fetchLists()
      .then(([p, s]) => {
        setProducts(p.items);
        setSlides(s.items);
      })
      .catch((e) => toast("error", (e as Error).message));
  }, [fetchLists, toast]);

  const saveHome = async (next: Homepage) => {
    setHome(next);
    setSaving(true);
    try {
      await adminFetch("/api/admin/settings/homepage", { method: "PUT", json: { value: next } });
      toast("success", "Homepage updated");
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const patch = async (collection: string, id: string, change: Record<string, unknown>) => {
    try {
      await adminFetch(`/api/admin/c/${collection}/${id}`, { method: "PATCH", json: change });
      await loadLists();
      toast("success", "Saved");
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };

  const move = async (list: (Product | Slide)[], collection: string, i: number, dir: -1 | 1) => {
    const a = list[i]!;
    const b = list[i + dir];
    if (!b) return;
    const ao = a.displayOrder;
    const bo = b.displayOrder === ao ? ao + dir : b.displayOrder;
    try {
      await adminFetch(`/api/admin/c/${collection}/${a.id}`, { method: "PATCH", json: { displayOrder: bo } });
      await adminFetch(`/api/admin/c/${collection}/${b.id}`, { method: "PATCH", json: { displayOrder: ao } });
      await loadLists();
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };

  if (!home) return <div className="grid place-items-center py-20 text-ink-400"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div>
      <PageHeader
        title="Homepage Control"
        description="Turn homepage sections on or off, and choose which products and slides appear. Changes are live as soon as they are saved."
        actions={<a href="/" target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3.5 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-50">View homepage <ExternalLink className="h-4 w-4" /></a>}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-ink-200 bg-white">
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <h2 className="font-display text-lg font-bold text-ink-900">Sections</h2>
            {saving && <Loader2 className="h-4 w-4 animate-spin text-ink-400" />}
          </div>
          <ul className="divide-y divide-ink-100">
            {SECTIONS.map((s) => (
              <li key={s.key} className="flex items-center justify-between gap-3 px-5 py-3">
                <div>
                  <p className="text-sm font-semibold text-ink-800">{s.label}</p>
                  {s.manage && <Link href={s.manage} className="text-xs font-medium text-brand-700 hover:underline">Manage content</Link>}
                </div>
                <Toggle label={`Show ${s.label}`} checked={home.sections[s.key] !== false} onChange={(v) => saveHome({ ...home, sections: { ...home.sections, [s.key]: v } })} />
              </li>
            ))}
          </ul>
          <div className="border-t border-ink-100 px-5 py-4">
            <label htmlFor="autoplay" className="field-label">Hero slide duration (seconds)</label>
            <div className="flex gap-2">
              <input id="autoplay" type="number" min={3} max={60} className="field !w-28 text-sm" value={home.heroAutoplaySeconds} onChange={(e) => setHome({ ...home, heroAutoplaySeconds: Number(e.target.value) })} />
              <Button onClick={() => saveHome(home)}>Save</Button>
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-ink-200 bg-white">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="font-display text-lg font-bold text-ink-900">Products on homepage</h2>
              <Link href="/admin/products" className="text-sm font-semibold text-brand-700 hover:underline">All products</Link>
            </div>
            <ul className="divide-y divide-ink-100">
              {products.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="flex flex-col">
                    <button type="button" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(products, "products", i, -1)} className="text-ink-400 hover:text-brand-700 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label={`Move ${p.name} down`} disabled={i === products.length - 1} onClick={() => move(products, "products", i, 1)} className="text-ink-400 hover:text-brand-700 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-800">{p.name}</p>
                    <div className="mt-0.5 flex items-center gap-2"><Badge value={p.status} />{p.status !== "published" && <span className="text-xs text-ink-400">Not visible until published</span>}</div>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-ink-500">
                    Featured
                    <Toggle label={`Feature ${p.name}`} checked={p.featured} onChange={(v) => patch("products", p.id, { featured: v })} />
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-ink-500">
                    Show
                    <Toggle label={`Show ${p.name} on homepage`} checked={p.showOnHomepage} onChange={(v) => patch("products", p.id, { showOnHomepage: v })} />
                  </label>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-ink-200 bg-white">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="font-display text-lg font-bold text-ink-900">Hero slides</h2>
              <Link href="/admin/hero-slides" className="text-sm font-semibold text-brand-700 hover:underline">Edit slides</Link>
            </div>
            <ul className="divide-y divide-ink-100">
              {slides.map((s, i) => (
                <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="flex flex-col">
                    <button type="button" aria-label={`Move ${s.title} up`} disabled={i === 0} onClick={() => move(slides, "hero_slides", i, -1)} className="text-ink-400 hover:text-brand-700 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label={`Move ${s.title} down`} disabled={i === slides.length - 1} onClick={() => move(slides, "hero_slides", i, 1)} className="text-ink-400 hover:text-brand-700 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                  </div>
                  <p className="flex-1 truncate text-sm font-semibold text-ink-800">{s.title}</p>
                  <Toggle label={`Activate ${s.title}`} checked={s.active} onChange={(v) => patch("hero_slides", s.id, { active: v })} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
