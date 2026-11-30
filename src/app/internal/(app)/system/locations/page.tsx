"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building, Plus, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/common/form";
import { PermissionGuard } from "@/components/common/guards";
import { ListView, type Column } from "@/components/common/list-view";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { formatAddress, useLocations } from "@/features/system/api";
import { LocationFormDialog } from "@/features/system/location-form-dialog";
import { LOCATION_STATUS, LOCATION_TYPE, options } from "@/lib/labels";
import type { Location, LocationStatus, LocationType } from "@/lib/types";

const columns: Column<Location>[] = [
  {
    header: "Номер",
    cell: (l) => (
      <span className="flex items-center gap-3">
        <span className="flex size-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
          {l.type === "warehouse" ? <Warehouse className="size-4" /> : <Building className="size-4" />}
        </span>
        № {l.number}
      </span>
    ),
  },
  { header: "Тип", cell: (l) => <StatusBadge {...(LOCATION_TYPE[l.type] ?? { label: l.type, tone: "gray" })} /> },
  { header: "Адрес", cell: (l) => <span className="text-gray-700 dark:text-gray-300">{formatAddress(l)}</span> },
  {
    header: "Статус",
    cell: (l) => <StatusBadge {...(LOCATION_STATUS[l.status.trim() as LocationStatus] ?? { label: l.status, tone: "gray" })} />,
  },
];

function LocationsList() {
  const router = useRouter();
  const { can } = useSession();
  const [page, setPage] = useState(1);
  const [number, setNumber] = useState("");
  const [type, setType] = useState<LocationType | "">("");
  const [status, setStatus] = useState<LocationStatus | "">("");
  const [createOpen, setCreateOpen] = useState(false);
  const query = useLocations({ page, number, type, status });
  const filtered = !!(number || type || status);

  return (
    <Page
      breadcrumbs={[{ label: "Система", href: "/internal/system" }, { label: "Локации" }]}
      title="Локации"
      description="Отделения, пункты выдачи и склады сети"
      actions={
        can("write:locations") && (
          <Button size="lg" className="px-4" onClick={() => setCreateOpen(true)}>
            <Plus /> Добавить локацию
          </Button>
        )
      }
    >
      <ListView
        columns={columns}
        data={query.data}
        rowKey={(l) => l.id}
        rowHref={(l) => `/internal/system/locations/${l.id}`}
        loading={query.isLoading}
        fetching={query.isFetching}
        error={query.error}
        onRefresh={() => query.refetch()}
        search={{
          value: number,
          onChange: (value) => {
            setNumber(value.replace(/\D/g, ""));
            setPage(1);
          },
          placeholder: "Поиск по номеру…",
        }}
        filters={
          <>
            <SelectField
              value={type}
              onChange={(value) => {
                setType(value);
                setPage(1);
              }}
              options={options(LOCATION_TYPE)}
              emptyLabel="Все типы"
              className="sm:w-44"
            />
            <SelectField
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              options={options(LOCATION_STATUS)}
              emptyLabel="Все статусы"
              className="sm:w-48"
            />
          </>
        }
        onClearFilters={
          filtered
            ? () => {
                setNumber("");
                setType("");
                setStatus("");
                setPage(1);
              }
            : undefined
        }
        page={page}
        onPageChange={setPage}
        empty={{
          title: filtered ? "Ничего не найдено" : "Локации ещё не добавлены",
          description: filtered ? "Попробуйте изменить фильтры." : undefined,
        }}
      />
      <LocationFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSaved={(location) => location && router.push(`/internal/system/locations/${location.id}`)}
      />
    </Page>
  );
}

export default function LocationsPage() {
  return (
    <PermissionGuard permissions={["read:locations"]}>
      <LocationsList />
    </PermissionGuard>
  );
}
