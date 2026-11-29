"use client";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors?: Record<string, string>,
  ) {
    super(message);
  }
}

/** Fetch wrapper for admin APIs. Redirects to login when the session has expired. */
export async function adminFetch<T = unknown>(url: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(url, {
    ...rest,
    credentials: "same-origin",
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    cache: "no-store",
  });
  if (res.status === 401) {
    // Full navigation on purpose: clears all client state after the session ends.
    window.location.replace(`${window.location.origin}/admin?expired=1`);
    throw new ApiError(401, "Session expired");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; fieldErrors?: Record<string, string> };
  if (!res.ok) throw new ApiError(res.status, data.error || `Request failed (${res.status})`, data.fieldErrors);
  return data as T;
}
