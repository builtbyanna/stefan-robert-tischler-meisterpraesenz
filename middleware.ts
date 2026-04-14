import { NextRequest, NextResponse } from "next/server";

// NOTE: Middleware cannot use @neondatabase/serverless (Edge Runtime limitations).
// We do a lightweight cookie-presence check here; the actual DB session validation
// happens in every API route and Server Component via lib/auth.ts → getSessionByToken().
const SESSION_COOKIE = "session_token";
const PROTECTED_PATHS = ["/dashboard"];
const AUTH_PATHS = ["/login"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p));

  // No cookie → redirect to login
  if (isProtected && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Has cookie on login page → redirect to dashboard
  if (isAuthPage && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
