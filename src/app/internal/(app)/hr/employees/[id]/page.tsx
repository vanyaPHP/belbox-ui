"use client";

import { use } from "react";
import { PermissionGuard } from "@/components/common/guards";
import { EmployeeView } from "@/features/hr/employee-view";

export default function EmployeePage({ params }: PageProps<"/internal/hr/employees/[id]">) {
  const { id } = use(params);
  return (
    <PermissionGuard permissions={["read:employees"]}>
      <EmployeeView id={id} />
    </PermissionGuard>
  );
}
