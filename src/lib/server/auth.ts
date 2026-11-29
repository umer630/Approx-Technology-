import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { getStore } from "@/lib/db";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  getSessionSecret,
  sha256Hex,
  signSession,
  verifySession,
} from "./session-token";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number, opts: object) => Promise<Buffer>;

export type AdminSession = { id: string; expiresAt: string };
type SessionRow = { id: string; createdAt: string; updatedAt: string; expiresAt: string; ip: string; userAgent: string };

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/** Returns a human readable problem if admin auth is not configured, else null. Never reveals values. */
export function authConfigProblem(): string | null {
  if (!getSessionSecret()) return "SESSION_SECRET is not set (must be at least 32 characters).";
  if (!process.env.ADMIN_PASSWORD_HASH && !process.env.ADMIN_PASSWORD)
    return "ADMIN_PASSWORD_HASH (recommended) or ADMIN_PASSWORD is not set.";
  return null;
}

/**
 * Hash format produced by `npm run hash-password`: scrypt$<N>$<saltB64>$<hashB64>
 */
export async function hashPassword(password: string, N = 16384): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64, { N, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(input: string): Promise<boolean> {
  if (!input || input.length > 512) return false;
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (stored) {
    const [scheme, n, saltB64, hashB64] = stored.split("$");
    if (scheme !== "scrypt" || !n || !saltB64 || !hashB64) return false;
    const expected = Buffer.from(hashB64, "base64");
    const actual = await scrypt(input, Buffer.from(saltB64, "base64"), expected.length, {
      N: Number(n),
      r: 8,
      p: 1,
      maxmem: 64 * 1024 * 1024,
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
  const plain = process.env.ADMIN_PASSWORD;
  if (!plain) return false;
  // Compare fixed-length digests so timing does not leak length or content.
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(plain).digest();
  return timingSafeEqual(a, b);
}

// ---------------------------------------------------------------------------
// Request helpers
// ---------------------------------------------------------------------------

export function clientIp(h: Headers): string {
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim().slice(0, 64);
  return (h.get("x-real-ip") || "unknown").slice(0, 64);
}

/** CSRF defence for cookie-authenticated mutations: the Origin (or Referer) must match the Host. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin") || req.headers.get("referer");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

export async function createSession(ip: string, userAgent: string): Promise<{ token: string; maxAge: number }> {
  const secret = getSessionSecret();
  if (!secret) throw new Error("SESSION_SECRET not configured");
  const sid = randomBytes(32).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const store = await getStore();
  await store.insert(
    "admin_sessions",
    { expiresAt: new Date(exp * 1000).toISOString(), ip: ip.slice(0, 64), userAgent: userAgent.slice(0, 300) },
    await sha256Hex(sid),
  );
  // Opportunistic cleanup of expired sessions.
  const all = await store.list<SessionRow>("admin_sessions");
  await Promise.all(
    all.filter((s) => Date.parse(s.expiresAt) < Date.now()).map((s) => store.remove("admin_sessions", s.id)),
  );
  return { token: await signSession({ sid, exp }, secret), maxAge: SESSION_TTL_SECONDS };
}

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}

async function sessionFromToken(token: string | undefined): Promise<AdminSession | null> {
  const secret = getSessionSecret();
  if (!secret) return null;
  const payload = await verifySession(token, secret);
  if (!payload) return null;
  const store = await getStore();
  const row = await store.get<SessionRow>("admin_sessions", await sha256Hex(payload.sid));
  if (!row || Date.parse(row.expiresAt) <= Date.now()) return null;
  return { id: row.id, expiresAt: row.expiresAt };
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  return sessionFromToken(jar.get(SESSION_COOKIE)?.value);
}

/** Use at the top of every protected admin page. */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin?expired=1");
  return session;
}

/**
 * Use at the top of every admin API handler. Returns an error response to send, or null if authorised.
 * Mutating methods additionally require a same-origin request (CSRF protection).
 */
export async function guardAdminApi(req: Request): Promise<NextResponse | null> {
  if (req.method !== "GET" && req.method !== "HEAD" && !isSameOrigin(req)) {
    return NextResponse.json({ error: "Cross-site request rejected" }, { status: 403 });
  }
  const token = req.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  const session = await sessionFromToken(token ? decodeURIComponent(token) : undefined);
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  return null;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const secret = getSessionSecret();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (secret && token) {
    const payload = await verifySession(token, secret);
    if (payload) {
      const store = await getStore();
      await store.remove("admin_sessions", await sha256Hex(payload.sid));
    }
  }
  jar.delete(SESSION_COOKIE);
}

export async function requestMeta() {
  const h = await headers();
  return { ip: clientIp(h), userAgent: h.get("user-agent") || "" };
}
