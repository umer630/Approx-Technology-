import "server-only";
import { getStore } from "@/lib/db";
import { sha256Hex } from "./session-token";

type AttemptRow = {
  id: string;
  createdAt: string;
  updatedAt: string;
  count: number;
  windowStart: string;
  lockedUntil: string;
};

/**
 * Persistent rate limiter (stored in the database so it holds across serverless
 * instances). Used for admin login and public form submissions.
 */
export async function checkRateLimit(
  scope: string,
  key: string,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const store = await getStore();
  const id = (await sha256Hex(`${scope}:${key}`)).slice(0, 48);
  const row = await store.get<AttemptRow>("login_attempts", id);
  const now = Date.now();
  if (row?.lockedUntil && Date.parse(row.lockedUntil) > now) {
    return { allowed: false, retryAfterSeconds: Math.ceil((Date.parse(row.lockedUntil) - now) / 1000) };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Records one attempt. When the limit is reached the key is locked for `lockMs`. */
export async function recordAttempt(
  scope: string,
  key: string,
  { limit, windowMs, lockMs = windowMs }: { limit: number; windowMs: number; lockMs?: number },
): Promise<void> {
  const store = await getStore();
  const id = (await sha256Hex(`${scope}:${key}`)).slice(0, 48);
  const row = await store.get<AttemptRow>("login_attempts", id);
  const now = Date.now();
  const inWindow = row && now - Date.parse(row.windowStart) < windowMs;
  const count = inWindow ? row.count + 1 : 1;
  const data = {
    count,
    windowStart: inWindow ? row.windowStart : new Date(now).toISOString(),
    lockedUntil: count >= limit ? new Date(now + lockMs).toISOString() : "",
  };
  if (row) await store.update("login_attempts", id, data);
  else await store.insert("login_attempts", data, id);
}

export async function clearAttempts(scope: string, key: string): Promise<void> {
  const store = await getStore();
  const id = (await sha256Hex(`${scope}:${key}`)).slice(0, 48);
  await store.remove("login_attempts", id);
}

export const LOGIN_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000, lockMs: 15 * 60 * 1000 };
export const LOGIN_GLOBAL_LIMIT = { limit: 50, windowMs: 15 * 60 * 1000, lockMs: 10 * 60 * 1000 };
export const FORM_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000, lockMs: 10 * 60 * 1000 };
