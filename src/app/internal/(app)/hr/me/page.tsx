"use client";

import { Forbidden } from "@/components/common/guards";
import { useSession } from "@/components/session/session-provider";
import { EmployeeView } from "@/features/hr/employee-view";

export default function MyEmployeeCardPage() {
  const { user } = useSession();

  if (!user.employee_id) {
    return <Forbidden description="Ваша учётная запись не привязана к карточке сотрудника." />;
  }

  return <EmployeeView id={user.employee_id} parents={[{ label: "Персонал", href: "/internal/hr" }]} />;
}
