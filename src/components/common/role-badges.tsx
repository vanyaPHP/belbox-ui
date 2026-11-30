import { ROLE_LABELS } from "@/lib/labels";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

export function RoleBadges({ roles, className }: { roles: Role[] | null | undefined; className?: string }) {
  if (!roles?.length) return <span className="text-sm text-gray-400 dark:text-gray-500">—</span>;
  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {roles.map((role) => (
        <span
          key={role}
          className="inline-flex items-center rounded-md bg-blue-100 px-1.5 py-0.5 text-[11px] font-medium text-blue-800 dark:bg-blue-500/20 dark:text-blue-300"
        >
          {ROLE_LABELS[role] ?? role}
        </span>
      ))}
    </div>
  );
}
