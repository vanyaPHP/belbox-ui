"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";

export function Panel({
  title,
  icon,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800",
        className,
      )}
    >
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-gray-700">
          <h2 className="flex items-center gap-2.5 text-base font-semibold text-gray-900 dark:text-white">
            {icon && (
              <span className="flex size-7 items-center justify-center rounded-md border border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400 [&_svg]:size-4">
                {icon}
              </span>
            )}
            {title}
          </h2>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1", className)}>
      <dt className="text-sm font-semibold text-gray-900 dark:text-white">{label}</dt>
      <dd className="text-sm break-words text-gray-500 dark:text-gray-400">{children ?? "—"}</dd>
    </div>
  );
}

export function FieldGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <dl className={cn("grid gap-x-6 gap-y-5 sm:grid-cols-2", className)}>{children}</dl>;
}

export function CopyField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
      <code className="flex-1 truncate font-mono text-xs text-gray-500 dark:text-gray-400">{value}</code>
      <button
        type="button"
        aria-label="Скопировать"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          toast.success("Скопировано в буфер обмена");
          setTimeout(() => setCopied(false), 1500);
        }}
        className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-gray-200"
      >
        {copied ? <Check className="size-3.5 text-green-500" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  );
}

export function DetailsAside({
  title,
  id,
  createdAt,
  updatedAt,
  children,
}: {
  title: string;
  id: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <aside className="space-y-5">
      <h3 className="border-b border-gray-200 pb-2 text-base font-semibold text-gray-900 dark:border-gray-700 dark:text-white">
        {title}
      </h3>
      <AsideItem label="Идентификатор">
        <CopyField value={id} />
      </AsideItem>
      {children}
      {createdAt !== undefined && (
        <AsideItem label="Создано">
          <span className="border-b border-dotted border-gray-400 dark:border-gray-600">{formatDateTime(createdAt)}</span>
        </AsideItem>
      )}
      {updatedAt !== undefined && (
        <AsideItem label="Обновлено">
          <span className="border-b border-dotted border-gray-400 dark:border-gray-600">{formatDateTime(updatedAt)}</span>
        </AsideItem>
      )}
    </aside>
  );
}

export function AsideItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <div className="text-sm text-gray-900 dark:text-white">{children}</div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="space-y-6">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
            <Skeleton className="mb-6 h-5 w-48" />
            <div className="grid gap-5 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, j) => (
                <div key={j} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-40" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-28" />
      </div>
    </div>
  );
}
