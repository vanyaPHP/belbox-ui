"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ShieldX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/components/session/session-provider";
import { APPS } from "@/config/apps";
import type { Permission } from "@/lib/types";

export function Forbidden({ description }: { description?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center"
    >
      <span className="flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
        <ShieldX className="size-6" />
      </span>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">Доступ запрещён</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {description ?? "У вас недостаточно прав для просмотра этого раздела. Обратитесь к администратору."}
      </p>
      <Link href="/internal" className={buttonVariants({ variant: "outline", size: "lg", className: "mt-2" })}>
        На главную
      </Link>
    </motion.div>
  );
}

export function AppGuard({ appId, children }: { appId: string; children: React.ReactNode }) {
  const { canAccessApp } = useSession();
  const app = APPS.find((candidate) => candidate.id === appId);
  if (!app) return <Forbidden />;
  return canAccessApp(app) ? children : <Forbidden description={`Приложение «${app.name}» недоступно для вашей роли.`} />;
}

export function PermissionGuard({ permissions, children }: { permissions: Permission[]; children: React.ReactNode }) {
  const { can } = useSession();
  return can(...permissions) ? children : <Forbidden />;
}
