"use client";

import { useState } from "react";
import Link from "next/link";
import { List, Network, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PermissionGuard } from "@/components/common/guards";
import { ListView, type Column } from "@/components/common/list-view";
import { Page } from "@/components/common/page";
import { RoleBadges } from "@/components/common/role-badges";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { HR_ROLES } from "@/config/apps";
import { OrgTree } from "@/features/hr/org-tree";
import { useEmployees } from "@/features/hr/api";
import { formatDate, formatPhone, initials } from "@/lib/format";
import { EMPLOYEE_STATUS } from "@/lib/labels";
import type { Employee } from "@/lib/types";
import { cn } from "@/lib/utils";

const columns: Column<Employee>[] = [
  {
    header: "Сотрудник",
    cell: (e) => (
      <div className="flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
          {initials(e.user?.full_name)}
        </span>
        <div className="min-w-0">
          <p className="truncate">{e.user?.full_name ?? "—"}</p>
          <p className="truncate text-xs font-normal text-gray-500 dark:text-gray-400">{e.user?.email}</p>
        </div>
      </div>
    ),
  },
  { header: "Роли", cell: (e) => <RoleBadges roles={e.user?.roles} /> },
  { header: "Телефон", cell: (e) => formatPhone(e.phone_number) },
  { header: "Статус", cell: (e) => <StatusBadge {...EMPLOYEE_STATUS[e.status]} /> },
  { header: "Дата начала", cell: (e) => formatDate(e.start_date) },
];

function Segmented<T extends string | boolean>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { label: string; value: T; icon?: React.ReactNode }[];
}) {
  return (
    <div className="inline-flex h-10 rounded-lg border border-gray-300 bg-gray-50 p-1 dark:border-gray-600 dark:bg-gray-700/40">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-all [&_svg]:size-4",
            value === option.value
              ? "bg-white text-gray-900 shadow-sm dark:bg-gray-600 dark:text-white"
              : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
          )}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}

function EmployeesList() {
  const { user, can, hasRole } = useSession();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const scoped = hasRole("hr_manager") && !hasRole("super_admin", "hr_head");
  const teamView = !hasRole(...HR_ROLES);
  const [view, setView] = useState<"tree" | "list">(teamView && user.employee_id ? "tree" : "list");
  const title = teamView ? "Моя команда" : "Сотрудники";
  const query = useEmployees({ page, search, showAll: scoped ? showAll : undefined }, view === "list");

  return (
    <Page
      breadcrumbs={[{ label: "Персонал", href: "/internal/hr" }, { label: title }]}
      title={title}
      description={
        teamView
          ? "Сотрудники в вашем подчинении, включая вложенные уровни. Только просмотр."
          : "Действующие и принятые на работу сотрудники"
      }
      actions={
        <>
          {user.employee_id && (
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { label: "Дерево", value: "tree", icon: <Network /> },
                { label: "Список", value: "list", icon: <List /> },
              ]}
            />
          )}
          {can("write:employees") && (
            <Link href="/internal/hr/employees/new" className={buttonVariants({ size: "lg", className: "px-4" })}>
              <Plus /> Новый сотрудник
            </Link>
          )}
        </>
      }
    >
      {view === "tree" && user.employee_id ? (
        <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-4 sm:p-6 dark:border-gray-700 dark:bg-gray-800/40">
          <OrgTree
            root={{ id: user.employee_id, full_name: user.full_name, email: user.email, roles: user.roles }}
            rootLabel="Вы"
            emptyText="У вас пока нет подчинённых"
          />
        </div>
      ) : (
      <ListView
        columns={columns}
        data={query.data}
        rowKey={(e) => e.id}
        rowHref={(e) => `/internal/hr/employees/${e.id}`}
        loading={query.isLoading}
        fetching={query.isFetching}
        error={query.error}
        onRefresh={() => query.refetch()}
        search={{
          value: search,
          onChange: (value) => {
            setSearch(value);
            setPage(1);
          },
          placeholder: "Поиск по ФИО…",
        }}
        filters={
          scoped && (
            <Segmented
              value={showAll}
              onChange={(value) => {
                setShowAll(value);
                setPage(1);
              }}
              options={[
                { label: "Мои сотрудники", value: false },
                { label: "Все", value: true },
              ]}
            />
          )
        }
        onClearFilters={
          search || showAll
            ? () => {
                setSearch("");
                setShowAll(false);
                setPage(1);
              }
            : undefined
        }
        page={page}
        onPageChange={setPage}
        empty={{
          title: search ? "Никого не нашли" : teamView ? "У вас пока нет подчинённых" : "Сотрудников пока нет",
          description: search ? "Попробуйте изменить запрос." : undefined,
        }}
      />
      )}
    </Page>
  );
}

export default function EmployeesPage() {
  return (
    <PermissionGuard permissions={["read:employees"]}>
      <EmployeesList />
    </PermissionGuard>
  );
}
