"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Briefcase, MapPin, Network, Pencil, Truck, UserMinus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { AsideItem, DetailSkeleton, DetailsAside, Field, FieldGrid, Panel } from "@/components/common/detail";
import { Forbidden } from "@/components/common/guards";
import { Page, type Crumb } from "@/components/common/page";
import { RoleBadges } from "@/components/common/role-badges";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { useEmployee, useFireEmployee } from "@/features/hr/api";
import { toastError } from "@/lib/notify";
import { DocumentsPanel } from "@/features/hr/documents-panel";
import { EditEmployeeDialog, employeeMetadata } from "@/features/hr/edit-employee-dialog";
import { SubordinatesTree } from "@/features/hr/org-tree";
import { formatAddress, useLocation, useVehicle } from "@/features/system/api";
import { ApiError } from "@/lib/api";
import { formatDate, formatPhone, maskIban } from "@/lib/format";
import { EMPLOYEE_STATUS, LOCATION_TYPE } from "@/lib/labels";
import { HR_ROLES } from "@/config/apps";
import type { EmployeeRef } from "@/lib/types";

const DEFAULT_PARENTS: Crumb[] = [
  { label: "Персонал", href: "/internal/hr" },
  { label: "Сотрудники", href: "/internal/hr/employees" },
];

// Non-HR staff can't open their upline, so show head/manager as plain text for them.
function PersonLink({ person, linkable }: { person: EmployeeRef | null; linkable: boolean }) {
  if (!person?.id) return <>—</>;
  if (!linkable) return <>{person.full_name ?? "—"}</>;
  return (
    <Link href={`/internal/hr/employees/${person.id}`} className="text-blue-600 hover:underline dark:text-blue-400">
      {person.full_name ?? "—"}
    </Link>
  );
}

function IbanValue({ value }: { value: string | null }) {
  const [revealed, setRevealed] = useState(false);
  if (!value) return <>—</>;
  return (
    <button
      type="button"
      onClick={() => setRevealed((v) => !v)}
      className="font-mono text-left transition-colors hover:text-gray-900 dark:hover:text-white"
      title={revealed ? "Скрыть" : "Показать полностью"}
    >
      {revealed ? value : maskIban(value)}
    </button>
  );
}

export function EmployeeView({ id, parents = DEFAULT_PARENTS }: { id: string; parents?: Crumb[] }) {
  const router = useRouter();
  const { user, can, hasRole } = useSession();
  const { data: employee, isLoading, error } = useEmployee(id);
  const fire = useFireEmployee(id);
  const [editOpen, setEditOpen] = useState(false);
  const [fireOpen, setFireOpen] = useState(false);

  const metadata = employee ? employeeMetadata(employee) : {};
  const location = useLocation(metadata.location_id, can("read:locations"));
  const vehicle = useVehicle(metadata.vehicle_id, can("read:vehicles"));

  if (error) {
    if (error instanceof ApiError && error.status === 403) return <Forbidden description="Этот сотрудник вне вашей зоны ответственности." />;
    return (
      <Page breadcrumbs={[...parents, { label: "Ошибка" }]} title="Сотрудник не найден" description={error.message}>
        <Link href="/internal/hr/employees" className="text-sm text-blue-600 hover:underline dark:text-blue-400">
          Вернуться к списку
        </Link>
      </Page>
    );
  }

  if (isLoading || !employee) {
    return (
      <Page breadcrumbs={[...parents, { label: "Загрузка…" }]}>
        <DetailSkeleton />
      </Page>
    );
  }

  const name = employee.user?.full_name ?? "Сотрудник";
  const status = EMPLOYEE_STATUS[employee.status];
  const canWrite =
    can("write:employees") &&
    (hasRole("super_admin", "hr_head") || (!!user.employee_id && employee.manager?.id === user.employee_id));
  const editable = canWrite && !["fired", "rejected"].includes(employee.status);
  // Mirrors EmployeePolicy::canViewSubordinates: HR managers only see the org tree of their own line.
  const canSeeTeam = hasRole("super_admin", "hr_head") || employee.id === user.employee_id || !hasRole("hr_manager");
  const locationLabel = location.data ? `№ ${location.data.number} · ${LOCATION_TYPE[location.data.type]?.label}` : undefined;
  const vehicleLabel = vehicle.data ? `${vehicle.data.plate_number} · ${vehicle.data.make} ${vehicle.data.model}` : undefined;

  return (
    <Page
      breadcrumbs={[...parents, { label: name }]}
      title={
        <span className="flex flex-wrap items-center gap-3">
          {name}
          <StatusBadge {...status} className="text-sm" />
        </span>
      }
      description={employee.user?.email}
      actions={
        editable && (
          <>
            <Button variant="outline" size="lg" onClick={() => setEditOpen(true)}>
              <Pencil /> Редактировать
            </Button>
            <Button variant="danger" size="lg" onClick={() => setFireOpen(true)}>
              <UserMinus /> Уволить
            </Button>
          </>
        )
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          <Panel
            title="Личные данные"
            icon={<UserRound />}
            actions={
              editable && (
                <Button variant="outline" size="icon-lg" aria-label="Редактировать" onClick={() => setEditOpen(true)}>
                  <Pencil />
                </Button>
              )
            }
          >
            <FieldGrid>
              <Field label="ФИО">{name}</Field>
              <Field label="Дата рождения">{formatDate(employee.birth_date)}</Field>
              <Field label="Мобильный телефон">{formatPhone(employee.phone_number)}</Field>
              <Field label="Личный email">{employee.personal_email ?? "—"}</Field>
              <Field label="Адрес проживания" className="sm:col-span-2">
                {employee.address}
              </Field>
              <Field label="IBAN">
                <IbanValue value={employee.iban} />
              </Field>
            </FieldGrid>
          </Panel>

          <Panel title="Работа" icon={<Briefcase />}>
            <FieldGrid>
              <Field label="Роли" className="sm:col-span-2">
                <RoleBadges roles={employee.user?.roles} />
              </Field>
              <Field label="Дата выхода">{formatDate(employee.start_date)}</Field>
              <Field label="Дата увольнения">{formatDate(employee.end_date)}</Field>
              <Field label="Руководитель">
                <PersonLink person={employee.head} linkable={hasRole(...HR_ROLES)} />
              </Field>
              <Field label="Менеджер HR">
                <PersonLink person={employee.manager} linkable={hasRole(...HR_ROLES)} />
              </Field>
              {can("read:locations") && (
                <Field label="Локация">
                  {metadata.location_id ? (
                    <Link href={`/internal/system/locations/${metadata.location_id}`} className="inline-flex items-center gap-1.5 text-blue-600 hover:underline dark:text-blue-400">
                      <MapPin className="size-3.5" />
                      {location.data ? formatAddress(location.data) : "Загрузка…"}
                    </Link>
                  ) : (
                    "Не закреплена"
                  )}
                </Field>
              )}
              {can("read:vehicles") && (
                <Field label="Транспорт">
                  {metadata.vehicle_id ? (
                    <Link href={`/internal/system/vehicles/${metadata.vehicle_id}`} className="inline-flex items-center gap-1.5 text-blue-600 hover:underline dark:text-blue-400">
                      <Truck className="size-3.5" />
                      {vehicleLabel ?? "Загрузка…"}
                    </Link>
                  ) : (
                    "Не закреплён"
                  )}
                </Field>
              )}
            </FieldGrid>
          </Panel>

          <DocumentsPanel employeeId={employee.id} documents={employee.documents ?? []} canWrite={canWrite} />

          {canSeeTeam && (
            <Panel title="Подчинённые" icon={<Network />}>
              <SubordinatesTree employeeId={employee.id} />
            </Panel>
          )}
        </div>

        <DetailsAside title="Детали" id={employee.id} createdAt={employee.created_at} updatedAt={employee.updated_at}>
          <AsideItem label="Статус">
            <StatusBadge {...status} />
          </AsideItem>
          {employee.user && (
            <AsideItem label="Учётная запись">
              <span className="text-gray-500 dark:text-gray-400">{employee.user.email}</span>
            </AsideItem>
          )}
        </DetailsAside>
      </div>

      {editable && (
        <EditEmployeeDialog
          employee={employee}
          open={editOpen}
          onOpenChange={setEditOpen}
          locationLabel={locationLabel}
          vehicleLabel={vehicleLabel}
        />
      )}
      <ConfirmDialog
        open={fireOpen}
        onOpenChange={setFireOpen}
        tone="danger"
        icon={<UserMinus />}
        title="Уволить сотрудника?"
        description={
          <>
            <b className="text-gray-900 dark:text-white">{name}</b> потеряет доступ к системе, а карточка будет перемещена в архив.
          </>
        }
        confirmLabel="Уволить"
        onConfirm={async () => {
          try {
            await fire.mutateAsync();
            toast.success("Сотрудник уволен");
            router.replace("/internal/hr/employees");
          } catch (e) {
            toastError(e);
            throw e;
          }
        }}
      />
    </Page>
  );
}
