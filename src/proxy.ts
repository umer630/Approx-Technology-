import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, getSessionSecret, verifySession } from "@/lib/server/session-token";

/**
 * First line of defence for the admin area: requests without a valid, unexpired,
 * correctly signed session cookie never reach admin pages or admin APIs.
 * Every admin page and API handler ALSO verifies the session server-side
 * (including revocation), so security never depends on this proxy alone.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLoginPage = pathname === "/admin" || pathname === "/admin/";
  const isAuthApi = pathname === "/api/admin/login" || pathname === "/api/admin/logout";
  if (isLoginPage || isAuthApi) return withNoIndex(NextResponse.next());

  const secret = getSessionSecret();
  const session = secret ? await verifySession(req.cookies.get(SESSION_COOKIE)?.value, secret) : null;
  if (session) return withNoIndex(NextResponse.next());

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin";
  url.search = "?expired=1";
  return withNoIndex(NextResponse.redirect(url));
}

function withNoIndex(res: NextResponse) {
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
