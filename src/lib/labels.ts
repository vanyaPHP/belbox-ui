import type {
  DocumentType,
  EmployeeStatus,
  LocationStatus,
  LocationType,
  Role,
  VehicleStatus,
} from "@/lib/types";

export type Tone = "success" | "failure" | "warning" | "info" | "gray" | "purple";

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Суперадминистратор",
  system_admin: "Системный администратор",
  hr_head: "Руководитель HR",
  hr_manager: "HR-менеджер",
  branch_manager: "Начальник отделения",
  driver: "Водитель",
  business_customer: "Бизнес-клиент",
  customer: "Клиент",
};

export const EMPLOYEE_STATUS: Record<EmployeeStatus, { label: string; tone: Tone }> = {
  pending: { label: "На согласовании", tone: "warning" },
  rejected: { label: "Отклонён", tone: "failure" },
  hired: { label: "Принят", tone: "info" },
  active: { label: "Работает", tone: "success" },
  fired: { label: "Уволен", tone: "gray" },
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  passport: "Паспорт",
  diploma: "Диплом",
  labour_book: "Трудовая книжка",
  driving_licence: "Водительское удостоверение",
  military_certificate: "Военный билет",
};

export const VEHICLE_STATUS: Record<VehicleStatus, { label: string; tone: Tone }> = {
  draft: { label: "Черновик", tone: "gray" },
  active: { label: "В работе", tone: "success" },
  maintenance: { label: "На обслуживании", tone: "warning" },
  inactive: { label: "Неактивен", tone: "failure" },
};

export const LOCATION_STATUS: Record<LocationStatus, { label: string; tone: Tone }> = {
  draft: { label: "Черновик", tone: "gray" },
  active: { label: "Работает", tone: "success" },
  temporary_closed: { label: "Временно закрыто", tone: "warning" },
  closed: { label: "Закрыто", tone: "failure" },
};

export const LOCATION_TYPE: Record<LocationType, { label: string; tone: Tone }> = {
  postal_point: { label: "Пункт выдачи", tone: "info" },
  warehouse: { label: "Склад", tone: "purple" },
};

export function options<T extends string>(map: Record<T, string | { label: string }>) {
  return (Object.keys(map) as T[]).map((value) => {
    const entry = map[value];
    return { value, label: typeof entry === "string" ? entry : entry.label };
  });
}
