"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { AsideItem, DetailSkeleton, DetailsAside, Field, FieldGrid, Panel } from "@/components/common/detail";
import { PermissionGuard } from "@/components/common/guards";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { formatAddress, useDeleteLocation, useLocation } from "@/features/system/api";
import { LocationFormDialog } from "@/features/system/location-form-dialog";
import { LOCATION_STATUS, LOCATION_TYPE } from "@/lib/labels";
import { toastError } from "@/lib/notify";
import type { LocationStatus } from "@/lib/types";

const BREADCRUMBS = [
  { label: "Система", href: "/internal/system" },
  { label: "Локации", href: "/internal/system/locations" },
];

function LocationView({ id }: { id: string }) {
  const router = useRouter();
  const { can } = useSession();
  const { data: location, isLoading, error } = useLocation(id);
  const remove = useDeleteLocation();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const canWrite = can("write:locations");

  if (error) {
    return (
      <Page breadcrumbs={[...BREADCRUMBS, { label: "Ошибка" }]} title="Локация не найдена" description={error.message}>
        <Link href="/internal/system/locations" className="text-sm text-blue-600 hover:underline dark:text-blue-400">
          Вернуться к списку
        </Link>
      </Page>
    );
  }

  if (isLoading || !location) {
    return (
      <Page breadcrumbs={[...BREADCRUMBS, { label: "Загрузка…" }]}>
        <DetailSkeleton />
      </Page>
    );
  }

  const status = LOCATION_STATUS[location.status.trim() as LocationStatus] ?? { label: location.status, tone: "gray" as const };
  const type = LOCATION_TYPE[location.type] ?? { label: location.type, tone: "gray" as const };
  const address = formatAddress(location);

  return (
    <Page
      breadcrumbs={[...BREADCRUMBS, { label: `№ ${location.number}` }]}
      title={
        <span className="flex flex-wrap items-center gap-3">
          {type.label} № {location.number}
          <StatusBadge {...status} className="text-sm" />
        </span>
      }
      description={address}
      actions={
        canWrite && (
          <>
            <Button variant="outline" size="lg" onClick={() => setEditOpen(true)}>
              <Pencil /> Редактировать
            </Button>
            <Button variant="danger" size="lg" onClick={() => setDeleteOpen(true)}>
              <Trash2 /> Удалить
            </Button>
          </>
        )
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          <Panel
            title="Информация о локации"
            icon={<MapPin />}
            actions={
              canWrite && (
                <Button variant="outline" size="icon-lg" aria-label="Редактировать" onClick={() => setEditOpen(true)}>
                  <Pencil />
                </Button>
              )
            }
          >
            <FieldGrid>
              <Field label="Номер">№ {location.number}</Field>
              <Field label="Тип">
                <StatusBadge {...type} />
              </Field>
              <Field label="Город">{location.city}</Field>
              <Field label="Улица">{location.street}</Field>
              <Field label="Дом">{location.house_number}</Field>
              <Field label="Корпус">{location.housing_number ?? "—"}</Field>
            </FieldGrid>
          </Panel>

          <a
            href={`https://yandex.by/maps/?text=${encodeURIComponent(address)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex h-40 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(127,127,127,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(127,127,127,0.1)_1px,transparent_1px)] bg-[size:24px_24px]" />
            <span className="relative flex flex-col items-center gap-2 text-sm font-medium text-gray-600 transition-colors group-hover:text-blue-600 dark:text-gray-300 dark:group-hover:text-blue-400">
              <span className="flex size-10 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg shadow-violet-600/30 transition-transform group-hover:-translate-y-1">
                <MapPin className="size-5" />
              </span>
              Открыть на карте
            </span>
          </a>
        </div>

        <DetailsAside title="Детали" id={location.id} createdAt={location.created_at} updatedAt={location.updated_at}>
          <AsideItem label="Статус">
            <StatusBadge {...status} />
          </AsideItem>
        </DetailsAside>
      </div>

      {canWrite && <LocationFormDialog location={location} open={editOpen} onOpenChange={setEditOpen} />}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        tone="danger"
        icon={<Trash2 />}
        title="Удалить локацию?"
        description={`Локация № ${location.number} будет удалена, а закреплённые сотрудники — откреплены.`}
        confirmLabel="Удалить"
        onConfirm={async () => {
          try {
            await remove.mutateAsync(location.id);
            toast.success("Локация удалена");
            router.replace("/internal/system/locations");
          } catch (e) {
            toastError(e);
            throw e;
          }
        }}
      />
    </Page>
  );
}

export default function LocationPage({ params }: PageProps<"/internal/system/locations/[id]">) {
  const { id } = use(params);
  return (
    <PermissionGuard permissions={["read:locations"]}>
      <LocationView id={id} />
    </PermissionGuard>
  );
}
