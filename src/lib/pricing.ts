import type {
  BuilderSelection,
  EstimateLine,
  EstimateSnapshot,
  Package,
  PricingCategory,
  PricingRule,
} from "@/lib/content/schemas";

/**
 * Configurable pricing engine used by the public Package Builder (live preview)
 * and the server (authoritative estimate stored with each request).
 *
 *   base rules (always included)
 * + selected platforms + AI + automation + integrations + design + maintenance
 * × company size multiplier
 * − active discounts (percent)
 * = estimated range, rounded to `roundTo`
 *
 * All numbers come from pricing_rules / packages managed in Admin → Packages & Pricing.
 */

export type PricingRuleLite = Pick<
  PricingRule,
  "id" | "category" | "label" | "description" | "min" | "max" | "multiplier" | "percent" | "active" | "displayOrder"
>;
export type PackageLite = Pick<
  Package,
  "id" | "name" | "description" | "priceMin" | "priceMax" | "recommendedFrom" | "features" | "highlighted" | "active" | "displayOrder"
>;

export const MULTI_SELECT: PricingCategory[] = ["platform", "ai", "automation", "integration"];
export const SINGLE_SELECT: PricingCategory[] = ["company_size", "design", "maintenance"];

const SELECTION_KEY: Record<string, keyof BuilderSelection> = {
  platform: "platforms",
  ai: "ai",
  automation: "automation",
  integration: "integrations",
  design: "design",
  maintenance: "maintenance",
  company_size: "companySize",
};

export function selectedIds(selection: BuilderSelection, category: PricingCategory): string[] {
  const key = SELECTION_KEY[category];
  if (!key) return [];
  const value = selection[key];
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}

export function roundTo(value: number, step: number): number {
  if (step <= 1) return Math.round(value);
  return Math.round(value / step) * step;
}

export function estimatePackage(
  rules: PricingRuleLite[],
  packages: PackageLite[],
  selection: BuilderSelection,
  options: { currency?: string; roundTo?: number } = {},
): EstimateSnapshot {
  const active = rules.filter((r) => r.active).sort((a, b) => a.displayOrder - b.displayOrder);
  const byId = new Map(active.map((r) => [r.id, r]));
  const lines: EstimateLine[] = [];

  for (const r of active.filter((r) => r.category === "base")) {
    lines.push({ ruleId: r.id, category: r.category, label: r.label, min: r.min, max: r.max });
  }

  for (const category of [...MULTI_SELECT, "design", "maintenance"] as PricingCategory[]) {
    const ids = selectedIds(selection, category);
    // Single-select categories only ever honour the first id.
    const chosen = MULTI_SELECT.includes(category) ? ids : ids.slice(0, 1);
    for (const id of new Set(chosen)) {
      const r = byId.get(id);
      if (!r || r.category !== category) continue; // ignore unknown/tampered ids
      lines.push({ ruleId: r.id, category: r.category, label: r.label, min: r.min, max: r.max });
    }
  }

  let min = lines.reduce((s, l) => s + l.min, 0);
  let max = lines.reduce((s, l) => s + Math.max(l.max, l.min), 0);

  const sizeRule = byId.get(selection.companySize);
  const multiplier = sizeRule && sizeRule.category === "company_size" ? sizeRule.multiplier : 1;
  min *= multiplier;
  max *= multiplier;

  const discountPercent = Math.min(
    90,
    active.filter((r) => r.category === "discount").reduce((s, r) => s + r.percent, 0),
  );
  min *= 1 - discountPercent / 100;
  max *= 1 - discountPercent / 100;

  const step = options.roundTo ?? 5000;
  min = roundTo(min, step);
  max = Math.max(min, roundTo(max, step));

  const tiers = packages.filter((p) => p.active).sort((a, b) => b.recommendedFrom - a.recommendedFrom);
  const tier = tiers.find((p) => min >= p.recommendedFrom) ?? tiers[tiers.length - 1];

  const includes = lines.filter((l) => l.category !== "base").map((l) => l.label);
  if (lines.some((l) => l.category === "base")) includes.push("Deployment");

  return {
    min,
    max,
    currency: options.currency ?? "PKR",
    packageName: tier ? `Approx ${tier.name} Package` : "Approx Custom Package",
    includes,
    lines,
    multiplier,
    discountPercent,
  };
}

/** Labels for each selected group (stored with requests so they remain readable if rules change later). */
export function selectionLabels(rules: PricingRuleLite[], selection: BuilderSelection): Record<string, string[]> {
  const byId = new Map(rules.map((r) => [r.id, r.label]));
  const out: Record<string, string[]> = {};
  for (const category of ["company_size", ...MULTI_SELECT, "design", "maintenance"] as PricingCategory[]) {
    out[category] = selectedIds(selection, category)
      .map((id) => byId.get(id))
      .filter((l): l is string => Boolean(l));
  }
  return out;
}

export function formatMoney(value: number, currency = "PKR"): string {
  return `${currency} ${Math.round(value).toLocaleString("en-US")}`;
}

export function formatRange(min: number, max: number, currency = "PKR"): string {
  if (!max || max <= min) return `${formatMoney(min, currency)}+`;
  return `${formatMoney(min, currency)} – ${Math.round(max).toLocaleString("en-US")}`;
}
