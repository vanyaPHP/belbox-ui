"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Clock, IdCard, Network, UserPlus, Users } from "lucide-react";
import { Panel } from "@/components/common/detail";
import { MetricCard } from "@/components/common/metric-card";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { HR_ROLES } from "@/config/apps";
import { useEmployees, useHiringRequests } from "@/features/hr/api";
import { formatDate, formatRelative, initials } from "@/lib/format";
import { EMPLOYEE_STATUS } from "@/lib/labels";
import type { Employee, Paginated } from "@/lib/types";

function countLabel(page: Paginated<unknown> | undefined) {
  return page ? page.meta.total : "—";
}

function PersonRow({ employee, meta }: { employee: Employee; meta: React.ReactNode }) {
  return (
    <Link
      href={`/internal/hr/employees/${employee.id}`}
      className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
        {initials(employee.user?.full_name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{employee.user?.full_name ?? "—"}</p>
        <p className="truncate text-xs text-gray-500 dark:text-gray-400">{employee.user?.email}</p>
      </div>
      {meta}
      <ArrowRight className="size-4 text-gray-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-gray-600" />
    </Link>
  );
}

function EmptyLine({ text }: { text: string }) {
  return <p className="px-2 py-6 text-center text-sm text-gray-500 dark:text-gray-400">{text}</p>;
}

export default function HrOverviewPage() {
  const { user, can, hasRole } = useSession();
  const teamView = !hasRole(...HR_ROLES);
  const canReadEmployees = can("read:employees");
  const canReadHirings = can("read:hirings");
  const employees = useEmployees({ page: 1, search: "" }, canReadEmployees);
  const hiring = useHiringRequests(1, canReadHirings);

  const recent = [...(employees.data?.data ?? [])]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5);

  return (
    <Page
      breadcrumbs={[{ label: "Персонал", href: "/internal/hr" }, { label: "Сводка" }]}
      title="Сводка"
      description={teamView ? "Ваша карточка и сотрудники в подчинении" : "Состояние штата и заявок на найм"}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {user.employee_id && (
          <Link href="/internal/hr/me" className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="group flex h-full items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md hover:shadow-gray-900/5 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600 dark:hover:shadow-black/20"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white transition-transform group-hover:scale-105">
                {initials(user.full_name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{user.full_name}</p>
                <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <IdCard className="size-3.5" /> Моя карточка и документы
                </p>
              </div>
              <ArrowRight className="size-4 text-gray-300 transition-colors group-hover:text-blue-500 dark:text-gray-600" />
            </motion.div>
          </Link>
        )}
        {canReadEmployees && (
          <MetricCard
            index={1}
            label={teamView ? "Моя команда" : "Сотрудники"}
            value={countLabel(employees.data)}
            hint={teamView ? "Подчинённые всех уровней" : "Работают и приняты на работу"}
            icon={teamView ? Network : Users}
            tone="blue"
            href="/internal/hr/employees"
            loading={employees.isLoading}
          />
        )}
        {canReadHirings && (
          <MetricCard
            index={2}
            label="Заявки на найм"
            value={countLabel(hiring.data)}
            hint="Ожидают решения руководителя"
            icon={Clock}
            tone="orange"
            href="/internal/hr/hiring-requests"
            loading={hiring.isLoading}
          />
        )}
        {can("write:employees") && (
          <Link href="/internal/hr/employees/new" className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.3 }}
              className="group flex h-full items-center gap-4 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 p-5 transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50 dark:border-blue-500/30 dark:bg-blue-500/5 dark:hover:border-blue-500/50 dark:hover:bg-blue-500/10"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/30 transition-transform group-hover:scale-110">
                <UserPlus className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Новый сотрудник</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Создать заявку на найм</p>
              </div>
            </motion.div>
          </Link>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {canReadHirings && (
          <Panel
            title="Ожидают решения"
            icon={<Clock />}
            bodyClassName="p-3"
            actions={
              <Link href="/internal/hr/hiring-requests" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
                Все заявки
              </Link>
            }
          >
            {hiring.isLoading ? (
              <EmptyLine text="Загрузка…" />
            ) : hiring.data?.data.length ? (
              hiring.data.data.slice(0, 5).map((employee) => (
                <PersonRow
                  key={employee.id}
                  employee={employee}
                  meta={<span className="text-xs text-gray-500 dark:text-gray-400">с {formatDate(employee.start_date)}</span>}
                />
              ))
            ) : (
              <EmptyLine text="Новых заявок нет" />
            )}
          </Panel>
        )}

        {canReadEmployees && (
          <Panel
            title={teamView ? "Моя команда" : "Недавно добавленные"}
            icon={<Users />}
            bodyClassName="p-3"
            actions={
              <Link href="/internal/hr/employees" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
                {teamView ? "Вся команда" : "Все сотрудники"}
              </Link>
            }
          >
            {employees.isLoading ? (
              <EmptyLine text="Загрузка…" />
            ) : recent.length ? (
              recent.map((employee) => (
                <PersonRow
                  key={employee.id}
                  employee={employee}
                  meta={
                    <div className="flex flex-col items-end gap-1">
                      <StatusBadge {...EMPLOYEE_STATUS[employee.status]} />
                      <span className="text-[11px] text-gray-400 dark:text-gray-500">{formatRelative(employee.created_at)}</span>
                    </div>
                  }
                />
              ))
            ) : (
              <EmptyLine text={teamView ? "У вас пока нет подчинённых" : "Пока нет сотрудников"} />
            )}
          </Panel>
        )}
      </div>
    </Page>
  );
}
