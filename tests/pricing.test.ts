import { describe, expect, it } from "vitest";
import { estimatePackage, formatRange, roundTo, selectionLabels, type PackageLite, type PricingRuleLite } from "@/lib/pricing";
import type { BuilderSelection } from "@/lib/content/schemas";

const r = (id: string, category: PricingRuleLite["category"], min: number, max: number, extra: Partial<PricingRuleLite> = {}): PricingRuleLite => ({
  id,
  category,
  label: id,
  description: "",
  min,
  max,
  multiplier: 1,
  percent: 0,
  active: true,
  displayOrder: 0,
  ...extra,
});

const rules: PricingRuleLite[] = [
  r("base", "base", 50_000, 100_000),
  r("web", "platform", 100_000, 200_000),
  r("android", "platform", 150_000, 300_000),
  r("assistant", "ai", 100_000, 250_000),
  r("crm", "automation", 80_000, 160_000),
  r("whatsapp", "integration", 20_000, 50_000),
  r("premium", "design", 100_000, 200_000),
  r("basic", "design", 0, 0),
  r("support", "maintenance", 30_000, 60_000),
  r("small", "company_size", 0, 0, { multiplier: 1 }),
  r("large", "company_size", 0, 0, { multiplier: 1.5 }),
  r("disabled", "platform", 999_999, 999_999, { active: false }),
];

const packages: PackageLite[] = [
  { id: "p1", name: "Starter", description: "", priceMin: 0, priceMax: 0, recommendedFrom: 0, features: [], highlighted: false, active: true, displayOrder: 1 },
  { id: "p2", name: "Professional", description: "", priceMin: 0, priceMax: 0, recommendedFrom: 400_000, features: [], highlighted: false, active: true, displayOrder: 2 },
  { id: "p3", name: "Enterprise", description: "", priceMin: 0, priceMax: 0, recommendedFrom: 1_000_000, features: [], highlighted: false, active: true, displayOrder: 3 },
];

const empty: BuilderSelection = { companySize: "", platforms: [], ai: [], automation: [], integrations: [], design: "", maintenance: "" };

describe("pricing engine", () => {
  it("always includes base rules", () => {
    const e = estimatePackage(rules, packages, empty, { roundTo: 1 });
    expect(e.min).toBe(50_000);
    expect(e.max).toBe(100_000);
    expect(e.includes).toEqual(["Deployment"]);
    expect(e.packageName).toBe("Approx Starter Package");
  });

  it("adds selected platforms, AI, automation, integrations, design and maintenance", () => {
    const e = estimatePackage(
      rules,
      packages,
      { ...empty, platforms: ["web", "android"], ai: ["assistant"], automation: ["crm"], integrations: ["whatsapp"], design: "premium", maintenance: "support" },
      { roundTo: 1 },
    );
    expect(e.min).toBe(50_000 + 100_000 + 150_000 + 100_000 + 80_000 + 20_000 + 100_000 + 30_000);
    expect(e.max).toBe(100_000 + 200_000 + 300_000 + 250_000 + 160_000 + 50_000 + 200_000 + 60_000);
    expect(e.includes).toContain("android");
    expect(e.includes.at(-1)).toBe("Deployment");
    expect(e.packageName).toBe("Approx Professional Package");
  });

  it("applies the company size multiplier", () => {
    const e = estimatePackage(rules, packages, { ...empty, companySize: "large", platforms: ["web"] }, { roundTo: 1 });
    expect(e.multiplier).toBe(1.5);
    expect(e.min).toBe((50_000 + 100_000) * 1.5);
  });

  it("applies active discounts and ignores inactive ones", () => {
    const withDiscount = [...rules, r("promo", "discount", 0, 0, { percent: 10 }), r("old", "discount", 0, 0, { percent: 50, active: false })];
    const e = estimatePackage(withDiscount, packages, { ...empty, platforms: ["web"] }, { roundTo: 1 });
    expect(e.discountPercent).toBe(10);
    expect(e.min).toBe(135_000);
  });

  it("ignores unknown, inactive or wrong-category ids (tampered input)", () => {
    const e = estimatePackage(rules, packages, { ...empty, platforms: ["disabled", "nope", "assistant"], design: "web" }, { roundTo: 1 });
    expect(e.min).toBe(50_000);
  });

  it("honours only one choice for single-select categories", () => {
    const sel = { ...empty, design: "premium" } as BuilderSelection;
    const e = estimatePackage(rules, packages, sel, { roundTo: 1 });
    expect(e.lines.filter((l) => l.category === "design")).toHaveLength(1);
  });

  it("rounds to the configured step and keeps max >= min", () => {
    expect(roundTo(123_456, 5000)).toBe(125_000);
    const e = estimatePackage(rules, packages, { ...empty, platforms: ["web"] }, { roundTo: 5000 });
    expect(e.min % 5000).toBe(0);
    expect(e.max).toBeGreaterThanOrEqual(e.min);
  });

  it("recommends the highest tier the estimate reaches", () => {
    const e = estimatePackage(rules, packages, { ...empty, companySize: "large", platforms: ["web", "android"], ai: ["assistant"], automation: ["crm"], design: "premium" }, { roundTo: 1 });
    expect(e.min).toBeGreaterThanOrEqual(800_000);
    expect(e.packageName).toBe(e.min >= 1_000_000 ? "Approx Enterprise Package" : "Approx Professional Package");
  });

  it("produces readable labels for stored requests", () => {
    const labels = selectionLabels(rules, { ...empty, platforms: ["web"], design: "basic" });
    expect(labels.platform).toEqual(["web"]);
    expect(labels.design).toEqual(["basic"]);
  });

  it("formats ranges", () => {
    expect(formatRange(150000, 300000)).toBe("PKR 150,000 – 300,000");
    expect(formatRange(3500000, 0)).toBe("PKR 3,500,000+");
  });
});
