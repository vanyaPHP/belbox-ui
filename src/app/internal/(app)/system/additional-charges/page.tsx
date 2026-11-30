"use client";

import { useState } from "react";
import { Percent, Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/common/form";
import { PermissionGuard } from "@/components/common/guards";
import { ListView, type Column } from "@/components/common/list-view";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { AdditionalChargeFormDialog } from "@/features/system/additional-charge-form-dialog";
import { additionalCharges } from "@/features/system/pricing-api";
import { ActiveOnlyFilter, ClientTypeFilter, PeriodCell, type ClientFilter } from "@/features/system/pricing-ui";
import { formatMoney, formatPercent, todayIso } from "@/lib/format";
import { CALCULATION_TYPE, DELIVERY_TYPE, clientType, options } from "@/lib/labels";
import type { AdditionalCharge, CalculationType, DeliveryType } from "@/lib/types";
import { cn } from "@/lib/utils";

function ChargeValue({ charge }: { charge: AdditionalCharge }) {
  const fixed = charge.calculation_type === "fixed";
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-md",
          fixed
            ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
            : "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
        )}
      >
        {fixed ? <Wallet className="size-3.5" /> : <Percent className="size-3.5" />}
      </span>
      <div>
        <p className="font-semibold text-gray-900 tabular-nums dark:text-white">
          {fixed ? formatMoney(charge.price_cops) : formatPercent(charge.percentage_value)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{CALCULATION_TYPE[charge.calculation_type]?.short}</p>
      </div>
    </div>
  );
}

const columns: Column<AdditionalCharge>[] = [
  {
    header: "Услуга",
    cell: (c) => <p className="line-clamp-2 max-w-sm min-w-64 whitespace-normal">{c.name}</p>,
  },
  { header: "Стоимость", cell: (c) => <ChargeValue charge={c} /> },
  {
    header: "Доставка",
    cell: (c) =>
      c.delivery_type ? (
        <StatusBadge {...DELIVERY_TYPE[c.delivery_type]} />
      ) : (
        <span className="text-xs text-gray-500 dark:text-gray-400">Любая</span>
      ),
  },
  { header: "Клиенты", cell: (c) => <StatusBadge {...clientType(c.is_business)} /> },
  { header: "Период", cell: (c) => <PeriodCell from={c.available_from} to={c.available_to} /> },
];

function AdditionalChargesList() {
  const { can } = useSession();
  const canWrite = can("write:additional-charges");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [client, setClient] = useState<ClientFilter>("");
  const [delivery, setDelivery] = useState<DeliveryType | "">("");
  const [calculation, setCalculation] = useState<CalculationType | "">("");
  const [activeOnly, setActiveOnly] = useState(true);
  const [editing, setEditing] = useState<AdditionalCharge | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const query = additionalCharges.useList({
    page,
    search,
    is_business: client,
    delivery_type: delivery,
    calculation_type: calculation,
    active_on: activeOnly ? todayIso() : undefined,
  });
  const filtered = !!(search || client || delivery || calculation || !activeOnly);
  const withPageReset = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  return (
    <Page
      breadcrumbs={[{ label: "Система", href: "/internal/system" }, { label: "Дополнительные услуги" }]}
      title="Дополнительные услуги"
      description="Надбавки к тарифу: фиксированные суммы и проценты от тарифа, ценности или наложенного платежа"
      actions={
        canWrite && (
          <Button size="lg" className="px-4" onClick={() => setCreateOpen(true)}>
            <Plus /> Добавить услугу
          </Button>
        )
      }
    >
      <ListView
        columns={columns}
        data={query.data}
        rowKey={(c) => c.id}
        onRowClick={canWrite ? setEditing : undefined}
        loading={query.isLoading}
        fetching={query.isFetching}
        error={query.error}
        onRefresh={() => query.refetch()}
        search={{ value: search, onChange: withPageReset(setSearch), placeholder: "Поиск по названию…" }}
        filters={
          <>
            <ClientTypeFilter value={client} onChange={withPageReset(setClient)} />
            <SelectField
              value={calculation}
              onChange={withPageReset(setCalculation)}
              options={options(CALCULATION_TYPE)}
              emptyLabel="Любой расчёт"
              className="sm:w-64"
            />
            <SelectField
              value={delivery}
              onChange={withPageReset(setDelivery)}
              options={options(DELIVERY_TYPE)}
              emptyLabel="Любая доставка"
              className="sm:w-60"
            />
            <ActiveOnlyFilter value={activeOnly} onChange={withPageReset(setActiveOnly)} />
          </>
        }
        onClearFilters={
          filtered
            ? () => {
                setSearch("");
                setClient("");
                setDelivery("");
                setCalculation("");
                setActiveOnly(true);
                setPage(1);
              }
            : undefined
        }
        page={page}
        onPageChange={setPage}
        empty={{
          title: search ? "Ничего не найдено" : activeOnly ? "Нет действующих услуг" : "Услуги не добавлены",
          description: activeOnly ? "Переключитесь на «Все периоды», чтобы увидеть запланированные и истёкшие." : undefined,
        }}
      />

      <AdditionalChargeFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <AdditionalChargeFormDialog
        charge={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
        canDelete={canWrite}
      />
    </Page>
  );
}

export default function AdditionalChargesPage() {
  return (
    <PermissionGuard permissions={["read:additional-charges"]}>
      <AdditionalChargesList />
    </PermissionGuard>
  );
}
