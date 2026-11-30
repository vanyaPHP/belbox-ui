import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Вход для сотрудников" };

function safeNext(value: string | string[] | undefined): string {
  const next = Array.isArray(value) ? value[0] : value;
  return next && next.startsWith("/internal") && !next.startsWith("//") ? next : "/internal";
}

async function LoginWithRedirect({ searchParams }: Pick<PageProps<"/internal/login">, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={safeNext(next)} />;
}

export default function LoginPage({ searchParams }: PageProps<"/internal/login">) {
  return (
    <Suspense fallback={<LoginForm next="/internal" />}>
      <LoginWithRedirect searchParams={searchParams} />
    </Suspense>
  );
}
