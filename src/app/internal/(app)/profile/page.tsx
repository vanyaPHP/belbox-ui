"use client";

import { KeyRound, UserCircle } from "lucide-react";
import { DetailsAside, Field, FieldGrid, Panel } from "@/components/common/detail";
import { Page } from "@/components/common/page";
import { RoleBadges } from "@/components/common/role-badges";
import { useSession } from "@/components/session/session-provider";
import { APPS } from "@/config/apps";
import { ICON_TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";

const PERMISSION_LABELS: Record<string, string> = {
  "read:employees": "Просмотр сотрудников",
  "write:employees": "Управление сотрудниками",
  "read:hirings": "Просмотр заявок на найм",
  "approve:hirings": "Одобрение найма",
  "reject:hirings": "Отклонение найма",
  "read:locations": "Просмотр локаций",
  "write:locations": "Управление локациями",
  "read:vehicles": "Просмотр транспорта",
  "write:vehicles": "Управление транспортом",
  "read:tariffs": "Просмотр тарифов",
  "write:tariffs": "Управление тарифами",
  "read:additional-charges": "Просмотр доп. услуг",
  "write:additional-charges": "Управление доп. услугами",
  "read:package-tariffs": "Просмотр тарифов на упаковку",
  "write:package-tariffs": "Управление тарифами на упаковку",
};

export default function ProfilePage() {
  const { user, canAccessApp } = useSession();

  return (
    <Page breadcrumbs={[{ label: "Рабочий стол", href: "/internal" }, { label: "Мой профиль" }]} title={user.full_name}>
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          <Panel title="Учётная запись" icon={<UserCircle />}>
            <FieldGrid>
              <Field label="ФИО">{user.full_name}</Field>
              <Field label="Рабочий email">{user.email}</Field>
              <Field label="Роли" className="sm:col-span-2">
                <RoleBadges roles={user.roles} />
              </Field>
            </FieldGrid>
          </Panel>

          <Panel title="Права доступа" icon={<KeyRound />}>
            {user.permissions.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">Нет назначенных прав.</p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {user.permissions.map((permission) => (
                  <li
                    key={permission}
                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-700"
                  >
                    <span className="text-sm text-gray-900 dark:text-white">{PERMISSION_LABELS[permission] ?? permission}</span>
                    <code className="font-mono text-[10px] text-gray-400 dark:text-gray-500">{permission}</code>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <DetailsAside title="Детали" id={user.id}>
          <div className="space-y-1.5">
            <p className="text-xs text-gray-500 dark:text-gray-400">Доступные приложения</p>
            <div className="flex flex-wrap gap-2">
              {APPS.filter(canAccessApp).map((app) => (
                <span
                  key={app.id}
                  className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 dark:border-gray-700 dark:text-gray-300"
                >
                  <span className={cn("flex size-4 items-center justify-center rounded", ICON_TONES[app.tone])}>
                    <app.icon className="size-3" />
                  </span>
                  {app.name}
                </span>
              ))}
            </div>
          </div>
        </DetailsAside>
      </div>
    </Page>
  );
}
