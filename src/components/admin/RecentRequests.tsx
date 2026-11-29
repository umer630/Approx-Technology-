"use client";

import Link from "next/link";
import { useState } from "react";
import { formatMoney } from "@/lib/pricing";
import { adminFetch } from "./api";
import { Badge, Button } from "./ui";
import { useToast } from "./Toast";

type Item = {
  id: string;
  name: string;
  company: string;
  requirement: string;
  budget: string;
  estimate: { min: number; max: number; currency: string } | null;
  createdAt: string;
  status: string;
};

export function RecentRequests({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const toast = useToast();

  const update = async (id: string, status: string) => {
    setBusy(id);
    try {
      await adminFetch(`/api/admin/c/custom_requests/${id}`, { method: "PATCH", json: { status } });
      setItems((list) => (status === "archived" ? list.filter((i) => i.id !== id) : list.map((i) => (i.id === id ? { ...i, status } : i))));
      toast("success", status === "archived" ? "Request archived" : "Marked as contacted");
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (!items.length) return <p className="px-5 py-10 text-center text-sm text-ink-500">No customer requests yet. Submissions from the Package Builder will appear here.</p>;

  return (
    <ul className="divide-y divide-ink-100">
      {items.map((r) => (
        <li key={r.id} className="px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">New Custom Solution Request</p>
              <p className="mt-0.5 font-semibold text-ink-900">
                {r.name} {r.company && <span className="font-normal text-ink-500">· {r.company}</span>}
              </p>
            </div>
            <Badge value={r.status} />
          </div>
          <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
            <div><dt className="inline text-ink-400">Requirement: </dt><dd className="inline text-ink-700">{r.requirement || "—"}</dd></div>
            <div><dt className="inline text-ink-400">Budget: </dt><dd className="inline text-ink-700">{r.budget || "—"}</dd></div>
            <div><dt className="inline text-ink-400">Estimate: </dt><dd className="inline text-ink-700">{r.estimate ? `${formatMoney(r.estimate.min, r.estimate.currency)} – ${Math.round(r.estimate.max).toLocaleString("en-US")}` : "—"}</dd></div>
            <div><dt className="inline text-ink-400">Date: </dt><dd className="inline text-ink-700">{new Date(r.createdAt).toLocaleString("en-GB")}</dd></div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href={`/admin/requests?open=${r.id}`} className="inline-flex items-center rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-800 hover:bg-ink-50">View</Link>
            {r.status !== "contacted" && (
              <Button variant="primary" className="!px-3 !py-1.5 text-xs" onClick={() => update(r.id, "contacted")} disabled={busy === r.id}>Mark as Contacted</Button>
            )}
            <Button className="!px-3 !py-1.5 text-xs" onClick={() => update(r.id, "archived")} disabled={busy === r.id}>Archive</Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
