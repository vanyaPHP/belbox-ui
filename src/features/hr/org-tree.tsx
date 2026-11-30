"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ChevronRight, Users } from "lucide-react";
import { RoleBadges } from "@/components/common/role-badges";
import { StatusBadge } from "@/components/common/status-badge";
import { useSubordinates } from "@/features/hr/api";
import { ApiError } from "@/lib/api";
import { initials } from "@/lib/format";
import { EMPLOYEE_STATUS } from "@/lib/labels";
import type { EmployeeTreeNode, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const DEPTH_TONES = [
  "from-blue-500 to-indigo-600 shadow-blue-500/25",
  "from-violet-500 to-purple-600 shadow-violet-500/25",
  "from-emerald-500 to-teal-600 shadow-emerald-500/25",
  "from-orange-500 to-amber-600 shadow-orange-500/25",
  "from-cyan-500 to-sky-600 shadow-cyan-500/25",
];

function pluralSubordinates(count: number) {
  return count % 10 === 1 && count % 100 !== 11 ? `${count} подчинённый` : `${count} подчинённых`;
}

interface NodeCardProps {
  id: string;
  fullName: string;
  email?: string;
  roles?: Role[];
  status?: EmployeeTreeNode["status"];
  count?: number;
  depth: number;
  open: boolean;
  onToggle?: () => void;
  highlight?: string;
}

function NodeCard({ id, fullName, email, roles, status, count = 0, depth, open, onToggle, highlight }: NodeCardProps) {
  const expandable = !!onToggle && count > 0;
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 transition-all dark:bg-gray-800",
        highlight
          ? "border-blue-300 ring-1 ring-blue-300/60 dark:border-blue-500/50 dark:ring-blue-500/30"
          : "border-gray-200 hover:border-gray-300 hover:shadow-sm dark:border-gray-700 dark:hover:border-gray-600",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={!expandable}
        aria-label={open ? "Свернуть" : "Развернуть"}
        aria-expanded={expandable ? open : undefined}
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-md transition-colors",
          expandable
            ? "text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
            : "cursor-default text-gray-300 dark:text-gray-600",
        )}
      >
        {expandable ? (
          <ChevronRight className={cn("size-4 transition-transform duration-200", open && "rotate-90")} />
        ) : (
          <span className="size-1.5 rounded-full bg-current" />
        )}
      </button>

      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white shadow-md",
          DEPTH_TONES[depth % DEPTH_TONES.length],
        )}
      >
        {initials(fullName)}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Link
            href={`/internal/hr/employees/${id}`}
            className="truncate text-sm font-semibold text-gray-900 hover:text-blue-600 hover:underline dark:text-white dark:hover:text-blue-400"
          >
            {fullName}
          </Link>
          {highlight && (
            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
              {highlight}
            </span>
          )}
        </div>
        {email && <p className="truncate text-xs text-gray-500 dark:text-gray-400">{email}</p>}
      </div>

      <div className="hidden items-center gap-2 md:flex">
        {roles && <RoleBadges roles={roles} />}
        {status && <StatusBadge {...EMPLOYEE_STATUS[status]} />}
      </div>

      {count > 0 && (
        <button
          type="button"
          onClick={onToggle}
          className="hidden shrink-0 items-center gap-1 rounded-full border border-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-600 transition-colors hover:border-blue-300 hover:text-blue-600 sm:inline-flex dark:border-gray-600 dark:text-gray-300 dark:hover:border-blue-500/50 dark:hover:text-blue-400"
        >
          <Users className="size-3" />
          {pluralSubordinates(count)}
        </button>
      )}
    </motion.div>
  );
}

function TreeNode({ node, depth }: { node: EmployeeTreeNode; depth: number }) {
  const [open, setOpen] = useState(false);
  const hasChildren = node.subordinates_count > 0;

  return (
    <li className="relative pl-7 before:absolute before:top-0 before:bottom-0 before:left-3 before:w-px before:bg-gray-200 last:before:bottom-auto last:before:h-[30px] after:absolute after:top-[30px] after:left-3 after:h-px after:w-4 after:bg-gray-200 dark:before:bg-gray-700 dark:after:bg-gray-700">
      <NodeCard
        id={node.id}
        fullName={node.full_name}
        email={node.email}
        roles={node.roles}
        status={node.status}
        count={node.subordinates_count}
        depth={depth}
        open={open}
        onToggle={hasChildren ? () => setOpen((value) => !value) : undefined}
      />
      <AnimatePresence initial={false}>
        {open && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <TreeBranch parentId={node.id} depth={depth + 1} />
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function TreeBranch({ parentId, depth, emptyText }: { parentId: string; depth: number; emptyText?: string }) {
  const { data, isLoading, error } = useSubordinates(parentId);

  if (isLoading) {
    return (
      <ul className="space-y-2 pt-2">
        {[0, 1].map((i) => (
          <li key={i} className="relative pl-7">
            <div className="h-[60px] animate-pulse rounded-xl border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800" />
          </li>
        ))}
      </ul>
    );
  }

  if (error) {
    return (
      <p className="flex items-center gap-2 py-3 pl-7 text-xs text-red-600 dark:text-red-400">
        <AlertTriangle className="size-3.5" />
        {error instanceof ApiError ? error.message : "Не удалось загрузить подчинённых"}
      </p>
    );
  }

  if (!data?.length) {
    return emptyText ? <p className="py-6 pl-7 text-sm text-gray-500 dark:text-gray-400">{emptyText}</p> : null;
  }

  return (
    <ul className="space-y-2 pt-2">
      {data.map((node) => (
        <TreeNode key={node.id} node={node} depth={depth} />
      ))}
    </ul>
  );
}

interface OrgTreeProps {
  root: { id: string; full_name: string; email?: string; roles?: Role[] };
  rootLabel?: string;
  emptyText?: string;
}

export function OrgTree({ root, rootLabel, emptyText = "Подчинённых нет" }: OrgTreeProps) {
  return (
    <div>
      <NodeCard
        id={root.id}
        fullName={root.full_name}
        email={root.email}
        roles={root.roles}
        depth={0}
        open
        highlight={rootLabel}
      />
      <div className="ml-3">
        <TreeBranch parentId={root.id} depth={1} emptyText={emptyText} />
      </div>
    </div>
  );
}

/** Subordinates of an already displayed employee, without repeating the employee as the root. */
export function SubordinatesTree({ employeeId, emptyText = "Подчинённых нет" }: { employeeId: string; emptyText?: string }) {
  return (
    <div className="-ml-4">
      <TreeBranch parentId={employeeId} depth={1} emptyText={emptyText} />
    </div>
  );
}
