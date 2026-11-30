"use client";

import { useState } from "react";
import { Package, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/components/common/guards";
import { ListView, type Column } from "@/components/common/list-view";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { PackageTariffFormDialog } from "@/features/system/package-tariff-form-dialog";
import { packageTariffs } from "@/features/system/pricing-api";
import { ActiveOnlyFilter, ClientTypeFilter, PeriodCell, type ClientFilter } from "@/features/system/pricing-ui";
import { formatMoney, todayIso } from "@/lib/format";
import { clientType } from "@/lib/labels";
import type { PackageTariff } from "@/lib/types";

const columns: Column<PackageTariff>[] = [
  {
    header: "Упаковка",
    cell: (p) => (
      <div className="flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
          <Package className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate">{p.name}</p>
          <p className="truncate text-xs font-normal text-gray-500 dark:text-gray-400">{p.subtitle}</p>
        </div>
      </div>
    ),
  },
  { header: "Клиенты", cell: (p) => <StatusBadge {...clientType(p.is_business)} /> },
  {
    header: "Цена",
    cell: (p) => <span className="font-semibold text-gray-900 tabular-nums dark:text-white">{formatMoney(p.price_cops)}</span>,
  },
  { header: "Период", cell: (p) => <PeriodCell from={p.available_from} to={p.available_to} /> },
];

function PackageTariffsList() {
  const { can } = useSession();
  const canWrite = can("write:package-tariffs");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [client, setClient] = useState<ClientFilter>("");
  const [activeOnly, setActiveOnly] = useState(true);
  const [editing, setEditing] = useState<PackageTariff | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const query = packageTariffs.useList({
    page,
    search,
    is_business: client,
    active_on: activeOnly ? todayIso() : undefined,
  });
  const filtered = !!(search || client || !activeOnly);

  return (
    <Page
      breadcrumbs={[{ label: "Система", href: "/internal/system" }, { label: "Упаковка" }]}
      title="Упаковка"
      description="Коробки, пакеты и конверты, которые продаются в отделениях"
      actions={
        canWrite && (
          <Button size="lg" className="px-4" onClick={() => setCreateOpen(true)}>
            <Plus /> Добавить упаковку
          </Button>
        )
      }
    >
      <ListView
        columns={columns}
        data={query.data}
        rowKey={(p) => p.id}
        onRowClick={canWrite ? setEditing : undefined}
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
          placeholder: "Поиск по названию или варианту…",
        }}
        filters={
          <>
            <ClientTypeFilter
              value={client}
              onChange={(value) => {
                setClient(value);
                setPage(1);
              }}
            />
            <ActiveOnlyFilter
              value={activeOnly}
              onChange={(value) => {
                setActiveOnly(value);
                setPage(1);
              }}
            />
          </>
        }
        onClearFilters={
          filtered
            ? () => {
                setSearch("");
                setClient("");
                setActiveOnly(true);
                setPage(1);
              }
            : undefined
        }
        page={page}
        onPageChange={setPage}
        empty={{
          title: search ? "Ничего не найдено" : activeOnly ? "Нет действующих тарифов на упаковку" : "Упаковка не добавлена",
          description: activeOnly ? "Переключитесь на «Все периоды», чтобы увидеть запланированные и истёкшие." : undefined,
        }}
      />

      <PackageTariffFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <PackageTariffFormDialog
        packageTariff={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
        canDelete={canWrite}
      />
    </Page>
  );
}

export default function PackageTariffsPage() {
  return (
    <PermissionGuard permissions={["read:package-tariffs"]}>
      <PackageTariffsList />
    </PermissionGuard>
  );
}
