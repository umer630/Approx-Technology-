"use client";

import { Suspense, useState } from "react";
import { PageHeader } from "./ui";
import { ResourceManager } from "./ResourceManager";
import { SettingsForm } from "./SettingsForm";

const TABS = [
  { key: "rules", label: "Pricing rules" },
  { key: "packages", label: "Packages" },
  { key: "settings", label: "Builder settings" },
] as const;

export function PricingManager() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("rules");
  return (
    <div>
      <PageHeader
        title="Packages & Pricing"
        description="Control every price used by the public Package Builder. Estimate = base + selected options, × company-size multiplier, − active discounts. Changes go live immediately."
      />
      <div role="tablist" className="mb-6 inline-flex rounded-xl border border-ink-200 bg-white p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === t.key ? "bg-brand-600 text-white" : "text-ink-600 hover:bg-ink-50"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <Suspense>
        {tab === "rules" && <ResourceManager moduleKey="pricing-rules" embedded />}
        {tab === "packages" && <ResourceManager moduleKey="packages" embedded />}
        {tab === "settings" && (
          <SettingsForm
            settingsKey="pricing"
            groups={[
              {
                title: "Estimate display",
                fields: [
                  { name: "currency", label: "Currency code", type: "text", required: true },
                  { name: "roundTo", label: "Round estimates to nearest", type: "number" },
                  { name: "disclaimer", label: "Estimate disclaimer", type: "textarea", rows: 3, wide: true },
                ],
              },
              {
                title: "Form options",
                fields: [
                  { name: "businessTypes", label: "Business types", type: "list", help: "One per line. Used in the builder and contact form." },
                  { name: "budgetRanges", label: "Budget ranges", type: "list", help: "One per line." },
                ],
              },
            ]}
          />
        )}
      </Suspense>
    </div>
  );
}
