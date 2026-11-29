import { NextResponse } from "next/server";
import {
  authConfigProblem,
  clientIp,
  createSession,
  isSameOrigin,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/server/auth";
import { SESSION_COOKIE } from "@/lib/server/session-token";
import { LOGIN_GLOBAL_LIMIT, LOGIN_LIMIT, checkRateLimit, clearAttempts, recordAttempt } from "@/lib/server/rate-limit";
import { logActivity } from "@/lib/server/activity";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const problem = authConfigProblem();
  if (problem) {
    console.error(`[approx] Admin login unavailable: ${problem}`);
    return NextResponse.json({ error: "Admin login is not configured on the server yet. See the README (ADMIN_PASSWORD_HASH and SESSION_SECRET)." }, { status: 503 });
  }

  const ip = clientIp(req.headers);
  // Per-IP limit, plus a global cap so rotating IP addresses cannot be used to brute-force.
  const perIp = await checkRateLimit("login", ip);
  const global = await checkRateLimit("login-global", "all");
  const limit = perIp.allowed ? global : perIp;
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many failed attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let password = "";
  try {
    const body = (await req.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!(await verifyPassword(password))) {
    await recordAttempt("login", ip, LOGIN_LIMIT);
    await recordAttempt("login-global", "all", LOGIN_GLOBAL_LIMIT);
    await new Promise((r) => setTimeout(r, 400 + Math.random() * 300));
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  await clearAttempts("login", ip);
  const { token, maxAge } = await createSession(ip, req.headers.get("user-agent") || "");
  await logActivity("Admin signed in", "admin", ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(maxAge));
  return res;
}
