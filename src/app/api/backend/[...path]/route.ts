import { NextResponse, type NextRequest } from "next/server";
import { API_URL, SESSION_COOKIE, isSameOrigin } from "@/lib/server/session";

const FORWARDED_RESPONSE_HEADERS = ["content-type", "content-disposition", "content-length", "cache-control"];

async function forward(request: NextRequest, ctx: RouteContext<"/api/backend/[...path]">) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  }

  const { path } = await ctx.params;
  if (path.some((segment) => segment === ".." || segment === "." || segment.includes("/"))) {
    return NextResponse.json({ error: "Bad path" }, { status: 400 });
  }

  const target = `${API_URL}/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
  const headers = new Headers({ Accept: request.headers.get("accept") ?? "application/json", Authorization: `Bearer ${token}` });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
    redirect: "manual",
  }).catch(() => null);

  if (!upstream) {
    return NextResponse.json({ error: "Сервис временно недоступен." }, { status: 502 });
  }

  const responseHeaders = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }

  const result = new NextResponse(upstream.status === 204 ? null : upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
  if (upstream.status === 401) result.cookies.delete(SESSION_COOKIE);
  return result;
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
