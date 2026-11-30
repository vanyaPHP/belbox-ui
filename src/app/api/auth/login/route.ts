import { NextResponse, type NextRequest } from "next/server";
import { API_URL, SESSION_COOKIE, isSameOrigin, sessionCookieOptions } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let credentials: { email?: unknown; password?: unknown };
  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  }

  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ email: credentials.email, password: credentials.password }),
    cache: "no-store",
  }).catch(() => null);

  if (!response) {
    return NextResponse.json({ error: "Сервис временно недоступен." }, { status: 502 });
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.token !== "string") {
    return NextResponse.json(data, { status: response.ok ? 502 : response.status });
  }

  const result = NextResponse.json({ ok: true });
  result.cookies.set(SESSION_COOKIE, data.token, sessionCookieOptions);
  return result;
}
