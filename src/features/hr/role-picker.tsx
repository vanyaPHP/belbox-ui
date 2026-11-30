"use client";

import { Check } from "lucide-react";
import { useSession } from "@/components/session/session-provider";
import { ROLE_LABELS } from "@/lib/labels";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const STAFF_ROLES: Role[] = ["hr_head", "hr_manager", "system_admin", "branch_manager", "driver"];

const ROLE_HINTS: Partial<Record<Role, string>> = {
  super_admin: "Полный доступ ко всем разделам",
  system_admin: "Локации и транспорт",
  hr_head: "Персонал и решения по найму",
  hr_manager: "Ведение своих сотрудников",
  branch_manager: "Управление отделением",
  driver: "Доставка и маршруты",
};

export function useAssignableRoles(): Role[] {
  const { hasRole } = useSession();
  return hasRole("super_admin") ? ["super_admin", ...STAFF_ROLES] : STAFF_ROLES;
}

export function RolePicker({
  value,
  onChange,
  invalid,
}: {
  value: Role[];
  onChange: (roles: Role[]) => void;
  invalid?: boolean;
}) {
  const roles = useAssignableRoles();
  const toggle = (role: Role) => onChange(value.includes(role) ? value.filter((r) => r !== role) : [...value, role]);

  return (
    <div className={cn("grid gap-2 sm:grid-cols-2", invalid && "rounded-lg ring-2 ring-red-500/30")}>
      {roles.map((role) => {
        const checked = value.includes(role);
        return (
          <button
            key={role}
            type="button"
            role="checkbox"
            aria-checked={checked}
            onClick={() => toggle(role)}
            className={cn(
              "flex items-start gap-3 rounded-lg border p-3 text-left transition-all",
              checked
                ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500 dark:border-blue-500 dark:bg-blue-500/10"
                : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:hover:border-gray-600 dark:hover:bg-gray-700/40",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                checked ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 dark:border-gray-600",
              )}
            >
              {checked && <Check className="size-3" strokeWidth={3} />}
            </span>
            <span>
              <span className="block text-sm font-medium text-gray-900 dark:text-white">{ROLE_LABELS[role]}</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">{ROLE_HINTS[role]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
