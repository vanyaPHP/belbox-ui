import "server-only";
import type { NextRequest } from "next/server";

export const SESSION_COOKIE = "belbox_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export const API_URL = (process.env.API_URL ?? "http://localhost:8000/api/v1").replace(/\/$/, "");

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
};

// CSRF guard for cookie-authenticated mutations: the request must originate from our own host.
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return request.method === "GET" || request.method === "HEAD";
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}
