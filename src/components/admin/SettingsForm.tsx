"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { FieldDef } from "@/lib/admin/modules";
import { adminFetch, ApiError } from "./api";
import { FieldInput } from "./FieldInput";
import { Button } from "./ui";
import { useToast } from "./Toast";

export type SettingsGroup = { title: string; description?: string; fields: FieldDef[] };

/** Generic editor for a settings document (site, pricing…). Nested keys use dot notation, e.g. "social.linkedin". */
export function SettingsForm({ settingsKey, groups }: { settingsKey: string; groups: SettingsGroup[] }) {
  const toast = useToast();
  const [value, setValue] = useState<Record<string, unknown> | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    adminFetch<{ value: Record<string, unknown> }>(`/api/admin/settings/${settingsKey}`)
      .then((r) => setValue(r.value ?? {}))
      .catch((e) => setLoadError((e as Error).message));
  }, [settingsKey]);

  const get = (path: string) => path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), value);
  const set = (path: string, v: unknown) =>
    setValue((prev) => {
      const next = structuredClone(prev ?? {});
      const keys = path.split(".");
      let o = next as Record<string, unknown>;
      for (const k of keys.slice(0, -1)) o = (o[k] ??= {}) as Record<string, unknown>;
      o[keys[keys.length - 1]!] = v;
      return next;
    });

  const save = async () => {
    setSaving(true);
    setErrors({});
    try {
      const res = await adminFetch<{ value: Record<string, unknown> }>(`/api/admin/settings/${settingsKey}`, { method: "PUT", json: { value } });
      setValue(res.value);
      toast("success", "Settings saved. The website has been updated.");
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrors(e.fieldErrors);
      toast("error", (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loadError) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p>;
  if (!value) return <div className="grid place-items-center py-20 text-ink-400"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <section key={g.title} className="rounded-2xl border border-ink-200 bg-white p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-ink-900">{g.title}</h2>
          {g.description && <p className="mt-1 text-sm text-ink-500">{g.description}</p>}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.name} className={f.wide || f.type === "textarea" || f.type === "list" ? "sm:col-span-2" : ""}>
                <FieldInput field={f} value={get(f.name)} onChange={(v) => set(f.name, v)} error={errors[f.name]} products={[]} folder="settings" />
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button variant="primary" onClick={save} loading={saving} className="shadow-lg">Save settings</Button>
      </div>
    </div>
  );
}
