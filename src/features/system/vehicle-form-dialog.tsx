"use client";

import { Controller, useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Truck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, SelectField, inputClass } from "@/components/common/form";
import { useSaveVehicle, type VehiclePayload } from "@/features/system/api";
import { ApiError } from "@/lib/api";
import { VEHICLE_STATUS, options } from "@/lib/labels";
import type { Vehicle, VehicleStatus } from "@/lib/types";

const schema = z.object({
  make: z.string().trim().min(1, "Укажите марку"),
  model: z.string().trim().min(1, "Укажите модель"),
  plate_number: z
    .string()
    .trim()
    .min(4, "Укажите гос. номер")
    .transform((v) => v.toUpperCase()),
  status: z.custom<VehicleStatus>().optional(),
});

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

interface Props {
  vehicle?: Vehicle;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (vehicle?: Vehicle) => void;
}

export function VehicleFormDialog({ vehicle, open, onOpenChange, onSaved }: Props) {
  const save = useSaveVehicle(vehicle?.id);
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Input, unknown, Output>({
    resolver: zodResolver(schema),
    values: {
      make: vehicle?.make ?? "",
      model: vehicle?.model ?? "",
      plate_number: vehicle?.plate_number ?? "",
      status: vehicle?.status,
    },
  });

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next && !vehicle) reset();
  };

  const onSubmit = handleSubmit(async (v) => {
    const payload: VehiclePayload = {};
    if (v.make !== vehicle?.make) payload.make = v.make;
    if (v.model !== vehicle?.model) payload.model = v.model;
    if (v.plate_number !== vehicle?.plate_number) payload.plate_number = v.plate_number;
    if (vehicle && v.status && v.status !== vehicle.status) payload.status = v.status;

    if (vehicle && Object.keys(payload).length === 0) {
      toast.info("Изменений нет");
      close(false);
      return;
    }

    try {
      const result = await save.mutateAsync(payload);
      toast.success(vehicle ? "Транспорт обновлён" : "Транспорт добавлен");
      close(false);
      onSaved?.(result);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, messages] of Object.entries(error.errors)) {
          setError(field as FieldPath<Input>, { message: messages[0] });
        }
      }
      toast.error(error instanceof ApiError ? error.message : "Не удалось сохранить");
    }
  });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="gap-0 p-0 sm:max-w-lg">
        <div className="flex items-start gap-3 border-b border-gray-200 px-6 py-5 dark:border-gray-700">
          <span className="flex size-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
            <Truck className="size-4" />
          </span>
          <div>
            <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-white">
              {vehicle ? "Редактирование транспорта" : "Новый транспорт"}
            </DialogTitle>
            <DialogDescription>
              {vehicle ? vehicle.plate_number : "Будет создан в статусе «Черновик»."}
            </DialogDescription>
          </div>
        </div>
        <form onSubmit={onSubmit} noValidate>
          <div className="grid gap-5 px-6 py-5 sm:grid-cols-2">
            <FormField label="Марка" htmlFor="make" required error={errors.make?.message}>
              <input id="make" className={inputClass} placeholder="MAN" aria-invalid={!!errors.make} {...register("make")} />
            </FormField>
            <FormField label="Модель" htmlFor="model" required error={errors.model?.message}>
              <input id="model" className={inputClass} placeholder="TGL 12.250" aria-invalid={!!errors.model} {...register("model")} />
            </FormField>
            <FormField label="Гос. номер" htmlFor="plate_number" required error={errors.plate_number?.message}>
              <input
                id="plate_number"
                className={`${inputClass} font-mono uppercase`}
                placeholder="1234 AB-7"
                aria-invalid={!!errors.plate_number}
                {...register("plate_number")}
              />
            </FormField>
            {vehicle && (
              <FormField label="Статус" htmlFor="vehicle_status" error={errors.status?.message}>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <SelectField
                      id="vehicle_status"
                      value={field.value ?? ""}
                      onChange={(value) => field.onChange(value || undefined)}
                      options={options(VEHICLE_STATUS)}
                    />
                  )}
                />
              </FormField>
            )}
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50/60 px-6 py-4 sm:flex-row sm:justify-end dark:border-gray-700 dark:bg-gray-900/30">
            <Button type="button" variant="outline" size="lg" onClick={() => close(false)}>
              Отмена
            </Button>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              {vehicle ? "Сохранить" : "Добавить"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
