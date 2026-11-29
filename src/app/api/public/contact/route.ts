import { NextResponse } from "next/server";
import { contactInputSchema } from "@/lib/content/schemas";
import { getStore } from "@/lib/db";
import { parsePublicSubmission } from "@/lib/server/public-api";
import { logActivity } from "@/lib/server/activity";

export async function POST(req: Request) {
  const parsed = await parsePublicSubmission(req, contactInputSchema, "form:contact");
  if (!parsed.ok) return parsed.response;
  const { website: _honeypot, ...input } = parsed.data;
  void _honeypot;

  try {
    const store = await getStore();
    const record = await store.insert("contact_messages", { ...input, status: "new", notes: "" });
    await store.insert("leads", {
      name: input.name,
      company: input.company,
      email: input.email,
      phone: input.phone,
      requirement: [input.requirement, input.platform, input.message].filter(Boolean).join(" — ").slice(0, 3000),
      budget: input.budget,
      source: "Website - Contact Form",
      sourceId: record.id,
      status: "new",
      notes: "",
    });
    await logActivity("New contact message", "contact_messages", `${input.name}${input.company ? ` (${input.company})` : ""}`);
    return NextResponse.json({ ok: true, id: record.id });
  } catch (err) {
    console.error("[approx] contact submission failed", err);
    return NextResponse.json({ error: "We couldn't send your message right now. Please try again later." }, { status: 500 });
  }
}
