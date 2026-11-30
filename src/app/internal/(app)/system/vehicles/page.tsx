"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/common/form";
import { PermissionGuard } from "@/components/common/guards";
import { ListView, type Column } from "@/components/common/list-view";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { useVehicles } from "@/features/system/api";
import { VehicleFormDialog } from "@/features/system/vehicle-form-dialog";
import { formatDate } from "@/lib/format";
import { VEHICLE_STATUS, options } from "@/lib/labels";
import type { Vehicle, VehicleStatus } from "@/lib/types";

const columns: Column<Vehicle>[] = [
  {
    header: "Гос. номер",
    cell: (v) => (
      <span className="inline-flex items-center rounded-md border border-gray-300 bg-gray-50 px-2 py-0.5 font-mono text-xs tracking-wider dark:border-gray-600 dark:bg-gray-900/60">
        {v.plate_number}
      </span>
    ),
  },
  { header: "Марка", cell: (v) => <span className="text-gray-900 dark:text-white">{v.make}</span> },
  { header: "Модель", cell: (v) => v.model },
  { header: "Статус", cell: (v) => <StatusBadge {...(VEHICLE_STATUS[v.status] ?? { label: v.status, tone: "gray" })} /> },
  { header: "Добавлен", cell: (v) => formatDate(v.created_at) },
];

function VehiclesList() {
  const router = useRouter();
  const { can } = useSession();
  const [page, setPage] = useState(1);
  const [plate, setPlate] = useState("");
  const [status, setStatus] = useState<VehicleStatus | "">("");
  const [createOpen, setCreateOpen] = useState(false);
  const query = useVehicles({ page, plate_number: plate, status });

  return (
    <Page
      breadcrumbs={[{ label: "Система", href: "/internal/system" }, { label: "Транспорт" }]}
      title="Транспорт"
      description="Автопарк компании: курьерские и магистральные машины"
      actions={
        can("write:vehicles") && (
          <Button size="lg" className="px-4" onClick={() => setCreateOpen(true)}>
            <Plus /> Добавить транспорт
          </Button>
        )
      }
    >
      <ListView
        columns={columns}
        data={query.data}
        rowKey={(v) => v.id}
        rowHref={(v) => `/internal/system/vehicles/${v.id}`}
        loading={query.isLoading}
        fetching={query.isFetching}
        error={query.error}
        onRefresh={() => query.refetch()}
        search={{
          value: plate,
          onChange: (value) => {
            setPlate(value);
            setPage(1);
          },
          placeholder: "Поиск по гос. номеру…",
        }}
        filters={
          <SelectField
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={options(VEHICLE_STATUS)}
            emptyLabel="Все статусы"
            className="sm:w-48"
          />
        }
        onClearFilters={
          plate || status
            ? () => {
                setPlate("");
                setStatus("");
                setPage(1);
              }
            : undefined
        }
        page={page}
        onPageChange={setPage}
        empty={{
          title: plate || status ? "Ничего не найдено" : "Транспорт ещё не добавлен",
          description: plate || status ? "Попробуйте изменить фильтры." : undefined,
        }}
      />
      <VehicleFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSaved={(vehicle) => vehicle && router.push(`/internal/system/vehicles/${vehicle.id}`)}
      />
    </Page>
  );
}

export default function VehiclesPage() {
  return (
    <PermissionGuard permissions={["read:vehicles"]}>
      <VehiclesList />
    </PermissionGuard>
  );
}
