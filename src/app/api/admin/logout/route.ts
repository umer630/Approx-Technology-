import { NextResponse } from "next/server";
import { destroySession, isSameOrigin } from "@/lib/server/auth";
import { SESSION_COOKIE } from "@/lib/server/session-token";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  await destroySession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0, sameSite: "strict" });
  return res;
}
