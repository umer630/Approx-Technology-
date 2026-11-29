import "server-only";
import { NextResponse } from "next/server";
import { guardAdminApi } from "./auth";
import { HttpError } from "./admin-crud";

type Handler<C> = (req: Request, ctx: C) => Promise<Response>;

/** Wraps an admin API handler with authentication, CSRF checks and consistent error responses. */
export function adminRoute<C>(handler: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    const denied = await guardAdminApi(req);
    if (denied) return denied;
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof HttpError) {
        return NextResponse.json({ error: err.message, fieldErrors: err.fieldErrors }, { status: err.status });
      }
      console.error("[approx] admin API error", err);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export async function readJson(req: Request, limit = 256_000): Promise<Record<string, unknown>> {
  if (!req.headers.get("content-type")?.includes("application/json")) throw new HttpError(415, "Expected JSON");
  const raw = await req.text();
  if (raw.length > limit) throw new HttpError(413, "Request too large");
  try {
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    return body as Record<string, unknown>;
  } catch {
    throw new HttpError(400, "Invalid JSON");
  }
}
