"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, UserCheck, UserX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PermissionGuard } from "@/components/common/guards";
import { ListView, type Column } from "@/components/common/list-view";
import { Page } from "@/components/common/page";
import { useSession } from "@/components/session/session-provider";
import { useHiringDecision, useHiringRequests } from "@/features/hr/api";
import { toastError } from "@/lib/notify";
import { formatDate, formatPhone, formatRelative, initials } from "@/lib/format";
import type { Employee } from "@/lib/types";

type Decision = { employee: Employee; decision: "approve" | "reject" };

function HiringRequestsList() {
  const { can } = useSession();
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Decision | null>(null);
  const query = useHiringRequests(page);
  const decide = useHiringDecision();
  const canApprove = can("approve:hirings");
  const canReject = can("reject:hirings");

  const columns: Column<Employee>[] = [
    {
      header: "Кандидат",
      cell: (e) => (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[11px] font-bold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
            {initials(e.user?.full_name)}
          </span>
          <div className="min-w-0">
            <p className="truncate">{e.user?.full_name ?? "—"}</p>
            <p className="truncate text-xs font-normal text-gray-500 dark:text-gray-400">{e.user?.email}</p>
          </div>
        </div>
      ),
    },
    { header: "Телефон", cell: (e) => formatPhone(e.phone_number) },
    {
      header: "Выход на работу",
      cell: (e) => {
        const isToday = e.start_date === new Date().toISOString().slice(0, 10);
        return (
          <span className="flex items-center gap-2">
            {formatDate(e.start_date)}
            {isToday && (
              <span className="rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700 dark:bg-green-500/15 dark:text-green-400">
                сегодня
              </span>
            )}
          </span>
        );
      },
    },
    { header: "Создана", cell: (e) => formatRelative(e.created_at) },
  ];

  if (canApprove || canReject) {
    columns.push({
      header: "Решение",
      className: "text-right",
      cell: (e) => (
        <div className="flex justify-end gap-2" onClick={(event) => event.stopPropagation()}>
          {canReject && (
            <Button variant="outline" size="lg" onClick={() => setPending({ employee: e, decision: "reject" })}>
              <X /> Отклонить
            </Button>
          )}
          {canApprove && (
            <Button variant="success" size="lg" onClick={() => setPending({ employee: e, decision: "approve" })}>
              <Check /> Одобрить
            </Button>
          )}
        </div>
      ),
    });
  }

  const approving = pending?.decision === "approve";
  const name = pending?.employee.user?.full_name ?? "кандидата";

  return (
    <Page
      breadcrumbs={[{ label: "Персонал", href: "/internal/hr" }, { label: "Заявки на найм" }]}
      title="Заявки на найм"
      description="Кандидаты, ожидающие решения. При одобрении в день выхода сотрудник сразу становится активным."
    >
      <ListView
        columns={columns}
        data={query.data}
        rowKey={(e) => e.id}
        rowHref={(e) => `/internal/hr/employees/${e.id}`}
        loading={query.isLoading}
        fetching={query.isFetching}
        error={query.error}
        onRefresh={() => query.refetch()}
        page={page}
        onPageChange={setPage}
        empty={{ title: "Новых заявок нет", description: "Все заявки рассмотрены." }}
      />

      <ConfirmDialog
        open={!!pending}
        onOpenChange={(open) => !open && setPending(null)}
        tone={approving ? "success" : "danger"}
        icon={approving ? <UserCheck /> : <UserX />}
        title={approving ? "Одобрить найм?" : "Отклонить заявку?"}
        description={
          approving
            ? `${name} будет принят(а) на работу с ${formatDate(pending?.employee.start_date)}.`
            : `Заявка на найм ${name} будет отклонена.`
        }
        confirmLabel={approving ? "Одобрить" : "Отклонить"}
        onConfirm={async () => {
          try {
            await decide.mutateAsync({ id: pending!.employee.id, decision: pending!.decision });
            toast.success(approving ? "Сотрудник принят на работу" : "Заявка отклонена");
          } catch (e) {
            toastError(e);
            throw e;
          }
        }}
      />
    </Page>
  );
}

export default function HiringRequestsPage() {
  return (
    <PermissionGuard permissions={["read:hirings"]}>
      <HiringRequestsList />
    </PermissionGuard>
  );
}
