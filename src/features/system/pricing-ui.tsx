"use client";

import { useState } from "react";
import { z } from "zod";
import { CalendarRange, Loader2, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Segmented } from "@/components/common/segmented";
import { StatusBadge } from "@/components/common/status-badge";
import type { Tone } from "@/lib/labels";
import { formatShortDate, todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

export function periodStatus(from: string, to: string): { label: string; tone: Tone } {
  const today = todayIso();
  if (today < from) return { label: "Запланирован", tone: "info" };
  if (today > to) return { label: "Истёк", tone: "gray" };
  return { label: "Действует", tone: "success" };
}

export function PeriodCell({ from, to }: { from: string; to: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex items-center gap-1.5 text-xs whitespace-nowrap text-gray-600 tabular-nums dark:text-gray-300">
        <CalendarRange className="size-3.5 text-gray-400" />
        {formatShortDate(from)} – {formatShortDate(to)}
      </span>
      <StatusBadge {...periodStatus(from, to)} />
    </div>
  );
}

export type ClientFilter = "" | "0" | "1";

export function ClientTypeFilter({ value, onChange }: { value: ClientFilter; onChange: (value: ClientFilter) => void }) {
  return (
    <Segmented
      value={value}
      onChange={onChange}
      options={[
        { label: "Все", value: "" },
        { label: "Физ. лица", value: "0" },
        { label: "Юр. лица", value: "1" },
      ]}
    />
  );
}

export function ActiveOnlyFilter({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  return (
    <Segmented
      value={value}
      onChange={onChange}
      options={[
        { label: "Все периоды", value: false },
        { label: "Действующие", value: true },
      ]}
    />
  );
}

// --- Form value converters (UI units ↔ API units) ---

const decimal = (maxFractionDigits: number) => new RegExp(`^\\d+(?:[.,]\\d{1,${maxFractionDigits}})?$`);
const parseDecimal = (value: string) => Number(value.replace(",", "."));

export const moneySchema = z
  .string()
  .trim()
  .regex(decimal(2), "Укажите сумму, например 5,91")
  .transform((value) => Math.round(parseDecimal(value) * 100));

export const weightSchema = z
  .string()
  .trim()
  .regex(decimal(3), "Укажите вес в кг, например 0,5")
  .transform((value) => Math.round(parseDecimal(value) * 1000));

export const percentSchema = z
  .string()
  .trim()
  .regex(decimal(1), "Укажите процент, например 1,5")
  .transform((value) => Math.round(parseDecimal(value) * 10))
  .pipe(z.number().max(1000, "Не больше 100 %"));

export const centsToInput = (cops: number | null | undefined) =>
  cops == null ? "" : (cops / 100).toFixed(2).replace(".", ",");
export const gramsToInput = (grams: number | null | undefined) =>
  grams == null ? "" : String(grams / 1000).replace(".", ",");
export const tenthsToInput = (tenths: number | null | undefined) =>
  tenths == null ? "" : String(tenths / 10).replace(".", ",");

export const periodShape = {
  available_from: z.string().min(1, "Укажите дату начала"),
  available_to: z.string().min(1, "Укажите дату окончания"),
};

export function withPeriodCheck<S extends z.ZodType<{ available_from: string; available_to: string }>>(schema: S) {
  return schema.refine((v) => !v.available_from || !v.available_to || v.available_to > v.available_from, {
    path: ["available_to"],
    message: "Окончание должно быть позже начала",
  });
}

export function defaultPeriod() {
  const year = new Date().getFullYear();
  return { available_from: `${year}-01-01`, available_to: `${year}-12-31` };
}

export function UnitInput({
  unit,
  className,
  ...props
}: React.ComponentProps<"input"> & { unit: string }) {
  return (
    <div className="relative">
      <input inputMode="decimal" {...props} className={cn(className, "pr-12 tabular-nums")} />
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-gray-400">
        {unit}
      </span>
    </div>
  );
}

interface PricingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon: React.ReactNode;
  title: string;
  description: string;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onDelete?: () => Promise<unknown>;
  deleteDescription?: string;
  children: React.ReactNode;
}

export function PricingDialog({
  open,
  onOpenChange,
  icon,
  title,
  description,
  submitting,
  submitLabel,
  onSubmit,
  onDelete,
  deleteDescription,
  children,
}: PricingDialogProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] gap-0 overflow-hidden p-0 sm:max-w-xl">
          <div className="flex items-start gap-3 border-b border-gray-200 px-6 py-5 dark:border-gray-700">
            <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 [&_svg]:size-4">
              {icon}
            </span>
            <div>
              <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-white">{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </div>
          </div>
          <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
            <div className="scrollbar-thin max-h-[calc(90vh-170px)] overflow-y-auto px-6 py-5">{children}</div>
            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50/60 px-6 py-4 sm:flex-row sm:items-center dark:border-gray-700 dark:bg-gray-900/30">
              {onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700 sm:mr-auto dark:text-red-400 dark:hover:bg-red-500/10"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 /> Удалить
                </Button>
              )}
              <Button type="button" variant="outline" size="lg" className="sm:ml-auto" onClick={() => onOpenChange(false)}>
                Отмена
              </Button>
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting && <Loader2 className="animate-spin" />}
                {submitLabel}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {onDelete && (
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          tone="danger"
          icon={<Trash2 />}
          title="Удалить запись?"
          description={deleteDescription ?? "Запись будет удалена без возможности восстановления."}
          confirmLabel="Удалить"
          onConfirm={async () => {
            await onDelete();
            onOpenChange(false);
          }}
        />
      )}
    </>
  );
}
