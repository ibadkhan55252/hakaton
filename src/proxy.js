/**
 * Next.js 16 request interception (replaces middleware.js).
 * Runs on the Node.js runtime. Optimistic checks only — real security
 * happens in lib/auth.js requireUser/requireAdmin (DB-backed).
 */
import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/token";

const USER_PREFIXES = [
  "/dashboard",
  "/onboarding",
  "/tracker",
  "/chat",
  "/progress",
  "/settings",
  "/plan",
];
const PUBLIC_PATHS = ["/", "/login", "/signup"];

/**
 * @param {import("next/server").NextRequest} request
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;
  const session = await verifyToken(token);

  const isUserPath = USER_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin");
  const isPublicPath = PUBLIC_PATHS.includes(pathname);

  // 1. Protected pages require a valid token.
  if ((isUserPath || isAdminPath) && !session) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // 2. Admin routes are admin-only: 404 for pages, 403 JSON for APIs.
  if (isAdminPath && session?.role !== "admin") {
    return NextResponse.rewrite(new URL("/404", request.url));
  }
  if (isAdminApi && session?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 3. Authenticated users should not see /login or /signup.
  if (isPublicPath && pathname !== "/" && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
