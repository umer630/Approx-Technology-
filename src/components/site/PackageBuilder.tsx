"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CircleCheck, Info, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type { BuilderSelection, PricingCategory, PricingSettings } from "@/lib/content/schemas";
import { estimatePackage, formatMoney, type PackageLite, type PricingRuleLite } from "@/lib/pricing";
import { SectionHeading } from "@/components/ui/SectionHeading";

type StepDef =
  | { key: "business"; title: string; hint: string }
  | { key: "multi"; category: PricingCategory; field: "platforms" | "ai" | "automation" | "integrations"; title: string; hint: string }
  | { key: "finish"; title: string; hint: string }
  | { key: "details"; title: string; hint: string };

const ALL_STEPS: StepDef[] = [
  { key: "business", title: "Your business", hint: "Tell us who the solution is for." },
  { key: "multi", category: "platform", field: "platforms", title: "Required platforms", hint: "Select every platform you need." },
  { key: "multi", category: "ai", field: "ai", title: "AI requirements", hint: "Optional. Choose the AI capabilities you want." },
  { key: "multi", category: "automation", field: "automation", title: "Business automation", hint: "Optional. Which systems should we automate?" },
  { key: "multi", category: "integration", field: "integrations", title: "Integrations", hint: "Optional. Connect your solution to other services." },
  { key: "finish", title: "Design & maintenance", hint: "Choose a design level and support plan." },
  { key: "details", title: "Your details", hint: "Where should we send your final quote?" },
];

const EMPTY: BuilderSelection = { companySize: "", platforms: [], ai: [], automation: [], integrations: [], design: "", maintenance: "" };

type Details = { name: string; email: string; phone: string; company: string; budget: string; requirements: string; website: string };
const EMPTY_DETAILS: Details = { name: "", email: "", phone: "", company: "", budget: "", requirements: "", website: "" };

function OptionCard({ rule, selected, onClick, type }: { rule: PricingRuleLite; selected: boolean; onClick: () => void; type: "checkbox" | "radio" }) {
  return (
    <button
      type="button"
      role={type}
      aria-checked={selected}
      onClick={onClick}
      className={`group flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition duration-200 ${
        selected ? "border-brand-400 bg-brand-50/70 shadow-[0_0_0_3px_rgba(38,166,59,0.12)]" : "border-ink-200 bg-white hover:border-brand-200 hover:bg-brand-50/30"
      }`}
    >
      <span
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center border transition ${type === "radio" ? "rounded-full" : "rounded-md"} ${
          selected ? "border-brand-600 bg-brand-600 text-white" : "border-ink-300 bg-white"
        }`}
      >
        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold text-ink-900">{rule.label}</span>
        {rule.description && <span className="mt-0.5 block text-[13px] text-ink-500">{rule.description}</span>}
      </span>
    </button>
  );
}

export function PackageBuilder({
  rules,
  packages,
  settings,
}: {
  rules: PricingRuleLite[];
  packages: PackageLite[];
  settings: PricingSettings;
}) {
  const reduce = useReducedMotion();
  const byCat = useMemo(() => {
    const m = new Map<string, PricingRuleLite[]>();
    for (const r of rules) m.set(r.category, [...(m.get(r.category) ?? []), r]);
    return m;
  }, [rules]);

  // Skip categories the admin has no active options for.
  const steps = useMemo(
    () => ALL_STEPS.filter((s) => s.key !== "multi" || (byCat.get(s.category)?.length ?? 0) > 0),
    [byCat],
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [selection, setSelection] = useState<BuilderSelection>(EMPTY);
  const [businessType, setBusinessType] = useState("");
  const [users, setUsers] = useState("");
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [reference, setReference] = useState("");

  const estimate = useMemo(
    () => estimatePackage(rules, packages, selection, { currency: settings.currency, roundTo: settings.roundTo }),
    [rules, packages, selection, settings.currency, settings.roundTo],
  );

  const step = steps[stepIndex]!;
  const isLast = stepIndex === steps.length - 1;

  const toggle = (field: "platforms" | "ai" | "automation" | "integrations", id: string) =>
    setSelection((s) => ({ ...s, [field]: s[field].includes(id) ? s[field].filter((x) => x !== id) : [...s[field], id] }));

  const validateStep = (): boolean => {
    const e: Record<string, string> = {};
    if (step.key === "multi" && step.category === "platform" && selection.platforms.length === 0)
      e.platforms = "Select at least one platform.";
    if (step.key === "details") {
      if (details.name.trim().length < 2) e.name = "Please enter your name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) e.email = "Please enter a valid email.";
      if (!/^[+()\-\s0-9]{7,}$/.test(details.phone.trim())) e.phone = "Please enter a valid phone/WhatsApp number.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goNext = () => {
    if (!validateStep()) return;
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  };

  const submit = async () => {
    if (!validateStep()) return;
    setStatus("submitting");
    setServerMessage("");
    try {
      const res = await fetch("/api/public/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...details,
          businessType,
          users: users ? Number(users) : 0,
          selections: selection,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string; fieldErrors?: Record<string, string> };
      if (!res.ok) {
        setStatus("error");
        setServerMessage(data.error || "Something went wrong. Please try again.");
        if (data.fieldErrors) setErrors(data.fieldErrors);
        return;
      }
      setReference(data.id ?? "");
      setStatus("done");
    } catch {
      setStatus("error");
      setServerMessage("Network error. Please check your connection and try again.");
    }
  };

  const reset = () => {
    setSelection(EMPTY);
    setDetails(EMPTY_DETAILS);
    setBusinessType("");
    setUsers("");
    setStepIndex(0);
    setStatus("idle");
    setErrors({});
  };

  const fieldError = (k: string) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1.5 text-sm text-red-600">
        {errors[k]}
      </p>
    ) : null;

  return (
    <section id="builder" aria-labelledby="builder-title" className="relative scroll-mt-20 py-20 sm:py-28">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50/40 via-white to-white" />
      <div className="container-x">
        <SectionHeading
          id="builder-title"
          eyebrow="Custom Solution Builder"
          title={
            <>
              Build Your Custom <span className="text-gradient">Technology Package</span>
            </>
          }
          subtitle="Tell us what you need. Approx Technology will help design the right solution for your business."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
          {/* Wizard */}
          <div className="card overflow-hidden">
            {status === "done" ? (
              <div className="p-8 text-center sm:p-12">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <CircleCheck className="h-8 w-8" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold text-ink-900">Request received</h3>
                <p className="mx-auto mt-2 max-w-md text-ink-500">
                  Thank you, {details.name.split(" ")[0]}. Our team will review your requirements and contact you with a final quote.
                </p>
                {reference && (
                  <p className="mt-4 text-sm text-ink-500">
                    Reference: <span className="font-mono font-semibold text-ink-800">{reference.slice(0, 8).toUpperCase()}</span>
                  </p>
                )}
                <button type="button" onClick={reset} className="btn btn-secondary mt-8">
                  <RotateCcw className="h-4 w-4" /> Start a new package
                </button>
              </div>
            ) : (
              <>
                {/* Step indicator */}
                <div className="border-b border-ink-100 bg-ink-50/60 px-5 py-4 sm:px-8">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-ink-900">
                      Step {stepIndex + 1} of {steps.length}
                    </span>
                    <span className="text-ink-500">{step.title}</span>
                  </div>
                  <div className="mt-3 flex gap-1.5" aria-hidden="true">
                    {steps.map((s, i) => (
                      <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= stepIndex ? "bg-brand-500" : "bg-ink-200"}`} />
                    ))}
                  </div>
                </div>

                <div className="min-h-[360px] p-5 sm:p-8">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={stepIndex}
                      initial={{ opacity: 0, x: reduce ? 0 : 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: reduce ? 0 : -24 }}
                      transition={{ duration: 0.28 }}
                    >
                      <h3 className="font-display text-xl font-bold text-ink-900 sm:text-2xl">{step.title}</h3>
                      <p className="mt-1 text-ink-500">{step.hint}</p>

                      <div className="mt-6">
                        {step.key === "business" && (
                          <div className="space-y-6">
                            <div className="grid gap-4 sm:grid-cols-2">
                              <div>
                                <label htmlFor="b-type" className="field-label">Business type</label>
                                <select id="b-type" className="field" value={businessType} onChange={(e) => setBusinessType(e.target.value)}>
                                  <option value="">Select your industry</option>
                                  {settings.businessTypes.map((b) => (
                                    <option key={b} value={b}>{b}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label htmlFor="b-users" className="field-label">Number of users / employees</label>
                                <input id="b-users" className="field" type="number" min={0} inputMode="numeric" placeholder="e.g. 25" value={users} onChange={(e) => setUsers(e.target.value.replace(/[^0-9]/g, "").slice(0, 8))} />
                              </div>
                            </div>
                            {(byCat.get("company_size")?.length ?? 0) > 0 && (
                              <fieldset>
                                <legend className="field-label">Company size</legend>
                                <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                                  {byCat.get("company_size")!.map((r) => (
                                    <OptionCard key={r.id} type="radio" rule={r} selected={selection.companySize === r.id} onClick={() => setSelection((s) => ({ ...s, companySize: r.id }))} />
                                  ))}
                                </div>
                              </fieldset>
                            )}
                          </div>
                        )}

                        {step.key === "multi" && (
                          <>
                            <div role="group" aria-label={step.title} aria-describedby={errors[step.field] ? `${step.field}-error` : undefined} className="grid gap-3 sm:grid-cols-2">
                              {(byCat.get(step.category) ?? []).map((r) => (
                                <OptionCard key={r.id} type="checkbox" rule={r} selected={selection[step.field].includes(r.id)} onClick={() => toggle(step.field, r.id)} />
                              ))}
                            </div>
                            {fieldError(step.field)}
                          </>
                        )}

                        {step.key === "finish" && (
                          <div className="space-y-6">
                            {(["design", "maintenance"] as const).map((cat) =>
                              (byCat.get(cat)?.length ?? 0) > 0 ? (
                                <fieldset key={cat}>
                                  <legend className="field-label">{cat === "design" ? "Design level" : "Maintenance & support"}</legend>
                                  <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                                    {byCat.get(cat)!.map((r) => (
                                      <OptionCard key={r.id} type="radio" rule={r} selected={selection[cat] === r.id} onClick={() => setSelection((s) => ({ ...s, [cat]: r.id }))} />
                                    ))}
                                  </div>
                                </fieldset>
                              ) : null,
                            )}
                          </div>
                        )}

                        {step.key === "details" && (
                          <div className="grid gap-4 sm:grid-cols-2">
                            {(
                              [
                                ["name", "Full name", "text", "name", true],
                                ["email", "Email", "email", "email", true],
                                ["phone", "Phone / WhatsApp", "tel", "tel", true],
                                ["company", "Company", "text", "organization", false],
                              ] as const
                            ).map(([k, label, type, auto, req]) => (
                              <div key={k}>
                                <label htmlFor={`d-${k}`} className="field-label">
                                  {label} {req && <span className="text-red-500">*</span>}
                                </label>
                                <input
                                  id={`d-${k}`}
                                  className="field"
                                  type={type}
                                  autoComplete={auto}
                                  required={req}
                                  maxLength={k === "phone" ? 40 : 160}
                                  value={details[k]}
                                  aria-invalid={Boolean(errors[k])}
                                  aria-describedby={errors[k] ? `${k}-error` : undefined}
                                  onChange={(e) => setDetails((d) => ({ ...d, [k]: e.target.value }))}
                                />
                                {fieldError(k)}
                              </div>
                            ))}
                            <div className="sm:col-span-2">
                              <label htmlFor="d-budget" className="field-label">Budget range</label>
                              <select id="d-budget" className="field" value={details.budget} onChange={(e) => setDetails((d) => ({ ...d, budget: e.target.value }))}>
                                <option value="">Select a budget range</option>
                                {settings.budgetRanges.map((b) => (
                                  <option key={b} value={b}>{b}</option>
                                ))}
                              </select>
                            </div>
                            <div className="sm:col-span-2">
                              <label htmlFor="d-req" className="field-label">Describe your requirements</label>
                              <textarea id="d-req" className="field min-h-[110px]" maxLength={4000} placeholder="What should the solution do? Who will use it? Any deadlines?" value={details.requirements} onChange={(e) => setDetails((d) => ({ ...d, requirements: e.target.value }))} />
                            </div>
                            {/* Honeypot (hidden from people, filled by bots) */}
                            <div className="hidden" aria-hidden="true">
                              <label htmlFor="d-website">Website</label>
                              <input id="d-website" tabIndex={-1} autoComplete="off" value={details.website} onChange={(e) => setDetails((d) => ({ ...d, website: e.target.value }))} />
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {status === "error" && serverMessage && (
                  <div role="alert" className="mx-5 mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-8">
                    {serverMessage}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 border-t border-ink-100 px-5 py-4 sm:px-8">
                  <button type="button" onClick={() => setStepIndex((i) => Math.max(0, i - 1))} disabled={stepIndex === 0} className="btn btn-ghost disabled:opacity-40">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  {isLast ? (
                    <button type="button" onClick={submit} disabled={status === "submitting"} className="btn btn-primary disabled:opacity-70">
                      {status === "submitting" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      Request Final Quote
                    </button>
                  ) : (
                    <button type="button" onClick={goNext} className="btn btn-primary">
                      Continue <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Live recommendation */}
          <aside aria-label="Recommended solution" className="lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-3xl border border-brand-200 bg-gradient-to-br from-white via-white to-brand-50 p-6 shadow-lift">
              <div aria-hidden="true" className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand-200/50 blur-3xl" />
              <p className="relative flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700">
                <Sparkles className="h-4 w-4" /> Recommended Solution
              </p>
              <p className="relative mt-2 font-display text-2xl font-bold text-ink-900">{estimate.packageName}</p>

              <div className="relative mt-5">
                <p className="text-sm font-medium text-ink-500">Estimated starting range</p>
                <motion.p
                  key={`${estimate.min}-${estimate.max}`}
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1 font-display text-[1.65rem] font-bold leading-tight text-ink-900"
                  aria-live="polite"
                >
                  {formatMoney(estimate.min, estimate.currency)}
                  <span className="text-ink-400"> – </span>
                  {Math.round(estimate.max).toLocaleString("en-US")}
                </motion.p>
                {estimate.multiplier !== 1 && (
                  <p className="mt-1 text-xs text-ink-500">Includes ×{estimate.multiplier} adjustment for company size</p>
                )}
                {estimate.discountPercent > 0 && (
                  <p className="mt-1 text-xs font-semibold text-brand-700">{estimate.discountPercent}% discount applied</p>
                )}
              </div>

              <div className="relative mt-5">
                <p className="text-sm font-semibold text-ink-900">Includes</p>
                <ul className="mt-2 space-y-1.5">
                  {estimate.includes.length === 0 ? (
                    <li className="text-sm text-ink-400">Select your requirements to see what&apos;s included.</li>
                  ) : (
                    estimate.includes.map((l) => (
                      <li key={l} className="flex items-center gap-2 text-sm text-ink-700">
                        <Check className="h-4 w-4 shrink-0 text-brand-600" strokeWidth={2.5} /> {l}
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <p className="relative mt-5 flex gap-2 rounded-2xl bg-white/80 p-3 text-xs leading-relaxed text-ink-500 ring-1 ring-ink-100">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                {settings.disclaimer || "This is an estimated starting range, not a final binding quotation."}
              </p>

              {status !== "done" && (
                <button
                  type="button"
                  onClick={() => {
                    if (!isLast) {
                      if (selection.platforms.length === 0) {
                        const platformStep = steps.findIndex((s) => s.key === "multi" && s.category === "platform");
                        if (platformStep >= 0) setStepIndex(platformStep);
                        setErrors({ platforms: "Select at least one platform." });
                        return;
                      }
                      setStepIndex(steps.length - 1);
                    } else submit();
                  }}
                  className="btn btn-primary relative mt-5 w-full"
                >
                  Request Final Quote <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>

            {packages.length > 0 && (
              <div className="mt-4 rounded-3xl border border-ink-200 bg-white p-5">
                <p className="text-sm font-semibold text-ink-900">Package tiers</p>
                <ul className="mt-3 space-y-2">
                  {packages.map((p) => (
                    <li
                      key={p.id}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm ${
                        estimate.packageName.includes(p.name) ? "bg-brand-50 font-semibold text-brand-800 ring-1 ring-brand-200" : "text-ink-600"
                      }`}
                    >
                      <span>{p.name}</span>
                      <span className="text-xs">from {formatMoney(p.priceMin, settings.currency)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
