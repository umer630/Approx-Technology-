import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { clientIp, isSameOrigin } from "./auth";
import { checkRateLimit, recordAttempt, FORM_LIMIT } from "./rate-limit";

/** Shared guard + parsing for public form endpoints. */
export async function parsePublicSubmission<S extends z.ZodType>(
  req: Request,
  schema: S,
  scope: string,
): Promise<{ ok: true; data: z.infer<S>; ip: string } | { ok: false; response: NextResponse }> {
  if (!isSameOrigin(req)) {
    return { ok: false, response: NextResponse.json({ error: "Invalid request origin." }, { status: 403 }) };
  }
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return { ok: false, response: NextResponse.json({ error: "Unsupported content type." }, { status: 415 }) };
  }
  const ip = clientIp(req.headers);
  const limit = await checkRateLimit(scope, ip);
  if (!limit.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Too many submissions. Please try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      ),
    };
  }
  const raw = await req.text();
  if (raw.length > 64_000) {
    return { ok: false, response: NextResponse.json({ error: "Submission is too large." }, { status: 413 }) };
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { ok: false, response: NextResponse.json({ error: "Invalid JSON." }, { status: 400 }) };
  }
  // Honeypot: pretend success for bots without storing anything.
  if (body && typeof body === "object" && typeof (body as { website?: unknown }).website === "string" && (body as { website: string }).website) {
    return { ok: false, response: NextResponse.json({ ok: true, id: "" }) };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, response: NextResponse.json({ error: "Please check the highlighted fields.", fieldErrors }, { status: 400 }) };
  }
  await recordAttempt(scope, ip, FORM_LIMIT);
  return { ok: true, data: parsed.data, ip };
}
