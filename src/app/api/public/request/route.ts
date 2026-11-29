import { NextResponse } from "next/server";
import { customRequestInputSchema, type CustomRequest, type Package, type PricingRule } from "@/lib/content/schemas";
import { getStore } from "@/lib/db";
import { getPricingSettings } from "@/lib/data";
import { estimatePackage, formatRange, selectionLabels } from "@/lib/pricing";
import { parsePublicSubmission } from "@/lib/server/public-api";
import { logActivity } from "@/lib/server/activity";

/** Package Builder submission. The estimate is recomputed server-side from current pricing rules. */
export async function POST(req: Request) {
  const parsed = await parsePublicSubmission(req, customRequestInputSchema, "form:request");
  if (!parsed.ok) return parsed.response;
  const { website: _honeypot, ...input } = parsed.data;
  void _honeypot;

  try {
    const store = await getStore();
    const [rules, packages, settings] = await Promise.all([
      store.list<PricingRule>("pricing_rules"),
      store.list<Package>("packages"),
      getPricingSettings(),
    ]);
    const estimate = estimatePackage(rules, packages, input.selections, { currency: settings.currency, roundTo: settings.roundTo });
    const labels = selectionLabels(rules, input.selections);

    const record = await store.insert<CustomRequest>("custom_requests", {
      ...input,
      selectionLabels: labels,
      estimate,
      status: "new",
      notes: "",
    });

    // Every approach is also tracked as a lead.
    await store.insert("leads", {
      name: input.name,
      company: input.company,
      email: input.email,
      phone: input.phone,
      requirement: [
        estimate.includes.join(", "),
        input.requirements,
      ].filter(Boolean).join(" — ").slice(0, 3000),
      budget: input.budget || formatRange(estimate.min, estimate.max, estimate.currency),
      source: "Website - Package Builder",
      sourceId: record.id,
      status: "new",
      notes: "",
    });

    await logActivity("New package request", "custom_requests", `${input.name}${input.company ? ` (${input.company})` : ""}`);
    return NextResponse.json({ ok: true, id: record.id, estimate: { min: estimate.min, max: estimate.max, packageName: estimate.packageName } });
  } catch (err) {
    console.error("[approx] custom request failed", err);
    return NextResponse.json({ error: "We couldn't save your request right now. Please try again or contact us directly." }, { status: 500 });
  }
}
