"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Trash2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { AsideItem, DetailSkeleton, DetailsAside, Field, FieldGrid, Panel } from "@/components/common/detail";
import { PermissionGuard } from "@/components/common/guards";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { toastError } from "@/lib/notify";
import { useDeleteVehicle, useVehicle } from "@/features/system/api";
import { VehicleFormDialog } from "@/features/system/vehicle-form-dialog";
import { VEHICLE_STATUS } from "@/lib/labels";

const BREADCRUMBS = [
  { label: "Система", href: "/internal/system" },
  { label: "Транспорт", href: "/internal/system/vehicles" },
];

function VehicleView({ id }: { id: string }) {
  const router = useRouter();
  const { can } = useSession();
  const { data: vehicle, isLoading, error } = useVehicle(id);
  const remove = useDeleteVehicle();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const canWrite = can("write:vehicles");

  if (error) {
    return (
      <Page breadcrumbs={[...BREADCRUMBS, { label: "Ошибка" }]} title="Транспорт не найден" description={error.message}>
        <Link href="/internal/system/vehicles" className="text-sm text-blue-600 hover:underline dark:text-blue-400">
          Вернуться к списку
        </Link>
      </Page>
    );
  }

  if (isLoading || !vehicle) {
    return (
      <Page breadcrumbs={[...BREADCRUMBS, { label: "Загрузка…" }]}>
        <DetailSkeleton />
      </Page>
    );
  }

  const status = VEHICLE_STATUS[vehicle.status] ?? { label: vehicle.status, tone: "gray" as const };

  return (
    <Page
      breadcrumbs={[...BREADCRUMBS, { label: vehicle.plate_number }]}
      title={
        <span className="flex flex-wrap items-center gap-3">
          <span className="font-mono tracking-wide">{vehicle.plate_number}</span>
          <StatusBadge {...status} className="text-sm" />
        </span>
      }
      description={`${vehicle.make} ${vehicle.model}`}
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
        <Panel
          title="Информация о транспорте"
          icon={<Truck />}
          actions={
            canWrite && (
              <Button variant="outline" size="icon-lg" aria-label="Редактировать" onClick={() => setEditOpen(true)}>
                <Pencil />
              </Button>
            )
          }
          className="h-fit"
        >
          <FieldGrid>
            <Field label="Марка">{vehicle.make}</Field>
            <Field label="Модель">{vehicle.model}</Field>
            <Field label="Гос. номер">
              <span className="font-mono">{vehicle.plate_number}</span>
            </Field>
            <Field label="Статус">
              <StatusBadge {...status} />
            </Field>
          </FieldGrid>
        </Panel>

        <DetailsAside title="Детали" id={vehicle.id} createdAt={vehicle.created_at} updatedAt={vehicle.updated_at}>
          <AsideItem label="Статус">
            <StatusBadge {...status} />
          </AsideItem>
        </DetailsAside>
      </div>

      {canWrite && <VehicleFormDialog vehicle={vehicle} open={editOpen} onOpenChange={setEditOpen} />}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        tone="danger"
        icon={<Trash2 />}
        title="Удалить транспорт?"
        description={`${vehicle.plate_number} будет удалён, а закреплённые за ним сотрудники будут откреплены.`}
        confirmLabel="Удалить"
        onConfirm={async () => {
          try {
            await remove.mutateAsync(vehicle.id);
            toast.success("Транспорт удалён");
            router.replace("/internal/system/vehicles");
          } catch (e) {
            toastError(e);
            throw e;
          }
        }}
      />
    </Page>
  );
}

export default function VehiclePage({ params }: PageProps<"/internal/system/vehicles/[id]">) {
  const { id } = use(params);
  return (
    <PermissionGuard permissions={["read:vehicles"]}>
      <VehicleView id={id} />
    </PermissionGuard>
  );
}
