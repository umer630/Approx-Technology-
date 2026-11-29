"use client";

import { Mail, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { CATEGORY_LABELS } from "@/lib/admin/modules";
import { formatMoney } from "@/lib/pricing";
import { whatsappLink } from "@/lib/utils";

type Row = Record<string, unknown>;

function Item({ label, children }: { label: string; children: ReactNode }) {
  if (children === "" || children == null) return null;
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-line text-sm text-ink-800">{children}</dd>
    </div>
  );
}

function Contact({ row }: { row: Row }) {
  const email = String(row.email ?? "");
  const phone = String(row.phone ?? "");
  return (
    <div className="flex flex-wrap gap-2">
      {email && (
        <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-700 hover:border-brand-300">
          <Mail className="h-4 w-4 text-brand-600" /> {email}
        </a>
      )}
      {phone && (
        <>
          <a href={`tel:${phone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-700 hover:border-brand-300">
            <Phone className="h-4 w-4 text-brand-600" /> {phone}
          </a>
          <a href={whatsappLink(phone)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-700 hover:border-brand-300">
            <MessageCircle className="h-4 w-4 text-brand-600" /> WhatsApp
          </a>
        </>
      )}
    </div>
  );
}

const fmt = (v: unknown) => (typeof v === "string" ? new Date(v).toLocaleString("en-GB") : "");

export function RequestDetail({ row }: { row: Row }) {
  const estimate = row.estimate as
    | { min: number; max: number; currency: string; packageName: string; includes: string[]; lines: { label: string; min: number; max: number; category: string }[]; multiplier: number; discountPercent: number }
    | undefined;
  const labels = (row.selectionLabels ?? {}) as Record<string, string[]>;
  return (
    <div className="space-y-5 rounded-2xl border border-ink-200 bg-ink-50/50 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-xl font-bold text-ink-900">{String(row.name ?? "")}</p>
          <p className="text-sm text-ink-500">
            {[row.company, row.businessType].filter(Boolean).join(" · ")} · Submitted {fmt(row.createdAt)}
          </p>
        </div>
        <Contact row={row} />
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        <Item label="Users / employees">{row.users ? String(row.users) : ""}</Item>
        <Item label="Budget">{String(row.budget ?? "")}</Item>
        <Item label="Company size">{(labels.company_size ?? []).join(", ")}</Item>
      </dl>
      <dl className="grid gap-4 sm:grid-cols-2">
        {["platform", "ai", "automation", "integration", "design", "maintenance"].map((k) => (
          <Item key={k} label={CATEGORY_LABELS[k] ?? k}>{(labels[k] ?? []).join(", ") || "—"}</Item>
        ))}
      </dl>
      <Item label="Requirements">{String(row.requirements ?? "")}</Item>
      {estimate && (
        <div className="rounded-xl border border-brand-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Estimated package (at submission time)</p>
          <p className="mt-1 font-display text-lg font-bold text-ink-900">{estimate.packageName}</p>
          <p className="font-semibold text-ink-800">
            {formatMoney(estimate.min, estimate.currency)} – {Math.round(estimate.max).toLocaleString("en-US")}
          </p>
          <ul className="mt-3 divide-y divide-ink-100 text-sm">
            {estimate.lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-3 py-1.5">
                <span className="text-ink-700">{l.label}</span>
                <span className="whitespace-nowrap text-ink-500">
                  {formatMoney(l.min, estimate.currency)} – {Math.round(l.max).toLocaleString("en-US")}
                </span>
              </li>
            ))}
          </ul>
          {(estimate.multiplier !== 1 || estimate.discountPercent > 0) && (
            <p className="mt-2 text-xs text-ink-500">
              {estimate.multiplier !== 1 && `Company size multiplier ×${estimate.multiplier}. `}
              {estimate.discountPercent > 0 && `Discount ${estimate.discountPercent}%.`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function MessageDetail({ row }: { row: Row }) {
  return (
    <div className="space-y-5 rounded-2xl border border-ink-200 bg-ink-50/50 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-xl font-bold text-ink-900">{String(row.name ?? "")}</p>
          <p className="text-sm text-ink-500">
            {[row.company, row.businessType].filter(Boolean).join(" · ")} · Received {fmt(row.createdAt)}
          </p>
        </div>
        <Contact row={row} />
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        <Item label="Requirement">{String(row.requirement ?? "")}</Item>
        <Item label="Budget">{String(row.budget ?? "")}</Item>
        <Item label="Preferred platform">{String(row.platform ?? "")}</Item>
      </dl>
      <Item label="Message">{String(row.message ?? "")}</Item>
    </div>
  );
}
