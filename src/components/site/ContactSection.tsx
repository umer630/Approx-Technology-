"use client";

import { CircleCheck, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { SiteSettings } from "@/lib/content/schemas";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whatsappLink } from "@/lib/utils";
import { useHydrated } from "@/components/ui/useHydrated";

type Form = {
  name: string;
  email: string;
  phone: string;
  company: string;
  businessType: string;
  requirement: string;
  budget: string;
  platform: string;
  message: string;
  website: string;
};
const EMPTY: Form = { name: "", email: "", phone: "", company: "", businessType: "", requirement: "", budget: "", platform: "", message: "", website: "" };

const REQUIREMENTS = ["AI solution", "Custom software", "Website / web app", "Mobile app", "Desktop app", "Business automation", "One of your products", "Other"];
const PLATFORMS = ["Website", "Web application", "Android", "iOS", "Windows", "Not sure yet"];

function validate(f: Form): Record<string, string> {
  const e: Record<string, string> = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.phone.trim() && !/^[+()\-\s0-9]{7,}$/.test(f.phone.trim())) e.phone = "Please enter a valid phone/WhatsApp number.";
  if (f.message.trim().length < 10) e.message = "Please tell us a little more (at least 10 characters).";
  return e;
}

export function ContactSection({
  site,
  businessTypes,
  budgetRanges,
}: {
  site: SiteSettings;
  businessTypes: string[];
  budgetRanges: string[];
}) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const hydrated = useHydrated();

  const set = (k: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) {
      document.getElementById(`c-${Object.keys(v)[0]}`)?.focus();
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; fieldErrors?: Record<string, string> };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "We couldn't send your message. Please try again.");
        if (data.fieldErrors) setErrors(data.fieldErrors);
        return;
      }
      setStatus("sent");
      setForm(EMPTY);
    } catch {
      setStatus("error");
      setMessage("Network error. Please check your connection and try again.");
    }
  };

  const input = (k: keyof Form, label: string, props: Record<string, unknown> = {}, required = false) => (
    <div>
      <label htmlFor={`c-${k}`} className="field-label">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={`c-${k}`}
        className="field"
        value={form[k]}
        onChange={set(k)}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `c-${k}-error` : undefined}
        required={required}
        {...props}
      />
      {errors[k] && (
        <p id={`c-${k}-error`} className="mt-1.5 text-sm text-red-600">
          {errors[k]}
        </p>
      )}
    </div>
  );

  const select = (k: keyof Form, label: string, options: string[]) => (
    <div>
      <label htmlFor={`c-${k}`} className="field-label">{label}</label>
      <select id={`c-${k}`} className="field" value={form[k]} onChange={set(k)}>
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );

  const channels = [
    site.email && { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    site.whatsapp && { icon: MessageCircle, label: "WhatsApp", value: site.whatsapp, href: whatsappLink(site.whatsapp, "Hello Approx Technology, I'd like to discuss a project.") },
    site.phone && { icon: Phone, label: "Phone", value: site.phone, href: `tel:${site.phone.replace(/\s+/g, "")}` },
    site.address && { icon: MapPin, label: "Location", value: site.address, href: "" },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href: string }[];

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative py-20 sm:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionHeading
            align="left"
            id="contact-title"
            eyebrow="Contact"
            title="Let's talk about your project"
            subtitle={`Share a few details and our team will get back to you.${channels.length ? " Prefer to talk directly? Use any of the channels below." : ""}`}
          />
          <Reveal delay={0.08}>
            <ol className="mt-8 space-y-4">
              {[
                ["We review your message", "Our team reads every enquiry and looks at your requirements."],
                ["We get in touch", "We contact you to clarify goals, users and timelines."],
                ["You receive a proposal", "A clear scope and quotation built around what you need."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-600 font-display text-sm font-bold text-white">{i + 1}</span>
                  <span>
                    <span className="block font-semibold text-ink-900">{t}</span>
                    <span className="block text-sm text-ink-500">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
          {channels.length > 0 && (
            <Reveal delay={0.1}>
              <ul className="mt-8 space-y-3">
                {channels.map(({ icon: Icon, label, value, href }) => (
                  <li key={label}>
                    {href ? (
                      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-soft">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
                        <span>
                          <span className="block text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</span>
                          <span className="block font-medium text-ink-900">{value}</span>
                        </span>
                      </a>
                    ) : (
                      <div className="flex items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
                        <span>
                          <span className="block text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</span>
                          <span className="block font-medium text-ink-900">{value}</span>
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>

        <Reveal delay={0.05}>
          <div className="card p-5 sm:p-8">
            {status === "sent" ? (
              <div className="py-10 text-center" role="status">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <CircleCheck className="h-8 w-8" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold text-ink-900">Message sent</h3>
                <p className="mx-auto mt-2 max-w-sm text-ink-500">Thank you for contacting Approx Technology. We&apos;ll be in touch soon.</p>
                <button type="button" className="btn btn-secondary mt-6" onClick={() => setStatus("idle")}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} method="post" noValidate className="grid gap-4 sm:grid-cols-2">
                {input("name", "Name", { autoComplete: "name", maxLength: 120 }, true)}
                {input("email", "Email", { type: "email", autoComplete: "email", maxLength: 200 }, true)}
                {input("phone", "Phone / WhatsApp", { type: "tel", autoComplete: "tel", maxLength: 40 })}
                {input("company", "Company", { autoComplete: "organization", maxLength: 160 })}
                {select("businessType", "Business type", businessTypes)}
                {select("requirement", "Requirement", REQUIREMENTS)}
                {select("budget", "Budget range", budgetRanges)}
                {select("platform", "Preferred platform", PLATFORMS)}
                <div className="sm:col-span-2">
                  <label htmlFor="c-message" className="field-label">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="c-message"
                    className="field min-h-[130px]"
                    value={form.message}
                    onChange={set("message")}
                    maxLength={4000}
                    required
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "c-message-error" : undefined}
                    placeholder="Tell us about your idea or requirement…"
                  />
                  {errors.message && (
                    <p id="c-message-error" className="mt-1.5 text-sm text-red-600">{errors.message}</p>
                  )}
                </div>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="c-website">Website</label>
                  <input id="c-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
                </div>
                {status === "error" && message && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">
                    {message}
                  </div>
                )}
                <div className="flex flex-col-reverse items-start gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-ink-400">We only use your details to respond to your enquiry.</p>
                  <button type="submit" disabled={!hydrated || status === "sending"} className="btn btn-primary w-full sm:w-auto disabled:opacity-70">
                    {status === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Send Message
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
