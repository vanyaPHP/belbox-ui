"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AppDefinition } from "@/config/apps";
import type { CurrentUser, Permission, Role } from "@/lib/types";
import { FullScreenState } from "@/components/common/full-screen-state";

interface Session {
  user: CurrentUser;
  can: (...permissions: Permission[]) => boolean;
  hasRole: (...roles: Role[]) => boolean;
  canAccessApp: (app: Pick<AppDefinition, "roles">) => boolean;
}

const SessionContext = createContext<Session | null>(null);

export const ME_QUERY_KEY = ["auth", "me"] as const;

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const { data: user, error, refetch, isFetching } = useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: () => api<{ user: CurrentUser }>("auth/me"),
    select: (data) => data.user,
    staleTime: 5 * 60_000,
  });

  const session = useMemo<Session | null>(() => {
    if (!user) return null;
    const can = (...permissions: Permission[]) => permissions.every((p) => user.permissions.includes(p));
    const hasRole = (...roles: Role[]) => roles.some((r) => user.roles.includes(r));
    return {
      user,
      can,
      hasRole,
      canAccessApp: (app) => app.roles.length === 0 || hasRole(...app.roles),
    };
  }, [user]);

  if (!session) {
    return error ? (
      <FullScreenState
        variant="error"
        title="Не удалось загрузить профиль"
        description={error.message}
        action={{ label: isFetching ? "Повторяем…" : "Повторить", onClick: () => refetch() }}
      />
    ) : (
      <FullScreenState variant="loading" title="Загружаем рабочее пространство…" />
    );
  }

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside <SessionProvider>");
  return session;
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    queryClient.clear();
    router.replace("/internal/login");
    router.refresh();
  }, [queryClient, router]);
}
