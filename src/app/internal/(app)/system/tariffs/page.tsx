"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/common/form";
import { PermissionGuard } from "@/components/common/guards";
import { ListView, type Column } from "@/components/common/list-view";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { tariffs } from "@/features/system/pricing-api";
import { ActiveOnlyFilter, ClientTypeFilter, PeriodCell, type ClientFilter } from "@/features/system/pricing-ui";
import { TariffFormDialog } from "@/features/system/tariff-form-dialog";
import { formatMoney, formatWeight, todayIso } from "@/lib/format";
import { DELIVERY_TYPE, clientType, options } from "@/lib/labels";
import type { DeliveryType, Tariff } from "@/lib/types";

const columns: Column<Tariff>[] = [
  {
    header: "Вес",
    cell: (t) => (
      <span className="tabular-nums">
        {formatWeight(t.min_weight_grams)} – {formatWeight(t.max_weight_grams)}
      </span>
    ),
  },
  { header: "Доставка", cell: (t) => <StatusBadge {...DELIVERY_TYPE[t.delivery_type]} /> },
  { header: "Клиенты", cell: (t) => <StatusBadge {...clientType(t.is_business)} /> },
  {
    header: "Цена",
    cell: (t) => <span className="font-semibold text-gray-900 tabular-nums dark:text-white">{formatMoney(t.price_cops)}</span>,
  },
  { header: "Период", cell: (t) => <PeriodCell from={t.available_from} to={t.available_to} /> },
];

function TariffsList() {
  const { can } = useSession();
  const canWrite = can("write:tariffs");
  const [page, setPage] = useState(1);
  const [client, setClient] = useState<ClientFilter>("");
  const [delivery, setDelivery] = useState<DeliveryType | "">("");
  const [activeOnly, setActiveOnly] = useState(true);
  const [editing, setEditing] = useState<Tariff | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const query = tariffs.useList({
    page,
    is_business: client,
    delivery_type: delivery,
    active_on: activeOnly ? todayIso() : undefined,
  });
  const filtered = !!(client || delivery || !activeOnly);
  const resetPage = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  return (
    <Page
      breadcrumbs={[{ label: "Система", href: "/internal/system" }, { label: "Тарифы" }]}
      title="Тарифы"
      description="Стоимость пересылки по весу, типу доставки и категории клиента"
      actions={
        canWrite && (
          <Button size="lg" className="px-4" onClick={() => setCreateOpen(true)}>
            <Plus /> Добавить тариф
          </Button>
        )
      }
    >
      <ListView
        columns={columns}
        data={query.data}
        rowKey={(t) => t.id}
        onRowClick={canWrite ? setEditing : undefined}
        loading={query.isLoading}
        fetching={query.isFetching}
        error={query.error}
        onRefresh={() => query.refetch()}
        filters={
          <>
            <ClientTypeFilter value={client} onChange={resetPage(setClient)} />
            <SelectField
              value={delivery}
              onChange={resetPage(setDelivery)}
              options={options(DELIVERY_TYPE)}
              emptyLabel="Любая доставка"
              className="sm:w-60"
            />
            <ActiveOnlyFilter value={activeOnly} onChange={resetPage(setActiveOnly)} />
          </>
        }
        onClearFilters={
          filtered
            ? () => {
                setClient("");
                setDelivery("");
                setActiveOnly(true);
                setPage(1);
              }
            : undefined
        }
        page={page}
        onPageChange={setPage}
        empty={{
          title: activeOnly ? "Нет действующих тарифов" : "Тарифы не найдены",
          description: activeOnly ? "Переключитесь на «Все периоды», чтобы увидеть запланированные и истёкшие." : undefined,
        }}
      />

      <TariffFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <TariffFormDialog
        tariff={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
        canDelete={canWrite}
      />
    </Page>
  );
}

export default function TariffsPage() {
  return (
    <PermissionGuard permissions={["read:tariffs"]}>
      <TariffsList />
    </PermissionGuard>
  );
}
