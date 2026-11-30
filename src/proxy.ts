import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "belbox_session";
const LOGIN_PATH = "/internal/login";

// Optimistic check only: the real authorization happens in the Laravel API.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (pathname === LOGIN_PATH) {
    return hasSession ? NextResponse.redirect(new URL("/internal", request.url)) : NextResponse.next();
  }

  if (!hasSession) {
    const url = new URL(LOGIN_PATH, request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/internal", "/internal/:path*"],
};
