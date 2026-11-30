"use client";

import { Controller, useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, SelectField, inputClass } from "@/components/common/form";
import { useSaveLocation, type LocationPayload } from "@/features/system/api";
import { ApiError } from "@/lib/api";
import { LOCATION_STATUS, LOCATION_TYPE, options } from "@/lib/labels";
import type { Location, LocationStatus, LocationType } from "@/lib/types";

const int = (max: number, message: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, message)
    .transform(Number)
    .pipe(z.number().int().min(1, message).max(max, `Не больше ${max}`));

const schema = z.object({
  type: z.string().refine((v) => v in LOCATION_TYPE, "Выберите тип"),
  status: z.custom<LocationStatus>().optional(),
  number: int(65535, "Укажите номер"),
  city: z.string().trim().min(2, "Укажите город"),
  street: z.string().trim().min(2, "Укажите улицу"),
  house_number: int(65535, "Укажите номер дома"),
  housing_number: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 255), "Число от 1 до 255")
    .transform((v) => (v === "" ? null : Number(v))),
});

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

interface Props {
  location?: Location;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (location?: Location) => void;
}

export function LocationFormDialog({ location, open, onOpenChange, onSaved }: Props) {
  const save = useSaveLocation(location?.id);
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
      type: location?.type ?? "",
      status: location?.status,
      number: location ? String(location.number) : "",
      city: location?.city ?? "",
      street: location?.street ?? "",
      house_number: location ? String(location.house_number) : "",
      housing_number: location?.housing_number ? String(location.housing_number) : "",
    },
  });

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next && !location) reset();
  };

  const onSubmit = handleSubmit(async (v) => {
    const payload: LocationPayload = {};
    if (v.type !== location?.type) payload.type = v.type as LocationType;
    if (v.number !== location?.number) payload.number = v.number;
    if (v.city !== location?.city) payload.city = v.city;
    if (v.street !== location?.street) payload.street = v.street;
    if (v.house_number !== location?.house_number) payload.house_number = v.house_number;
    if (v.housing_number !== null && v.housing_number !== location?.housing_number) payload.housing_number = v.housing_number;
    if (location && v.status && v.status !== location.status) payload.status = v.status;

    if (location && Object.keys(payload).length === 0) {
      toast.info("Изменений нет");
      close(false);
      return;
    }

    try {
      const result = await save.mutateAsync(payload);
      toast.success(location ? "Локация обновлена" : "Локация добавлена");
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
      <DialogContent className="gap-0 p-0 sm:max-w-xl">
        <div className="flex items-start gap-3 border-b border-gray-200 px-6 py-5 dark:border-gray-700">
          <span className="flex size-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
            <MapPin className="size-4" />
          </span>
          <div>
            <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-white">
              {location ? `Локация № ${location.number}` : "Новая локация"}
            </DialogTitle>
            <DialogDescription>
              {location ? "Изменение данных локации" : "Будет создана в статусе «Черновик»."}
            </DialogDescription>
          </div>
        </div>
        <form onSubmit={onSubmit} noValidate>
          <div className="grid gap-5 px-6 py-5 sm:grid-cols-2">
            <FormField label="Тип" htmlFor="location_type" required error={errors.type?.message}>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <SelectField
                    id="location_type"
                    value={field.value as LocationType | ""}
                    onChange={field.onChange}
                    options={options(LOCATION_TYPE)}
                    emptyLabel="Выберите тип…"
                    invalid={!!errors.type}
                  />
                )}
              />
            </FormField>
            <FormField label="Номер" htmlFor="location_number" required error={errors.number?.message}>
              <input id="location_number" inputMode="numeric" className={inputClass} placeholder="220030" aria-invalid={!!errors.number} {...register("number")} />
            </FormField>
            <FormField label="Город" htmlFor="city" required error={errors.city?.message}>
              <input id="city" className={inputClass} placeholder="Минск" aria-invalid={!!errors.city} {...register("city")} />
            </FormField>
            <FormField label="Улица" htmlFor="street" required error={errors.street?.message}>
              <input id="street" className={inputClass} placeholder="пр-т Независимости" aria-invalid={!!errors.street} {...register("street")} />
            </FormField>
            <FormField label="Дом" htmlFor="house_number" required error={errors.house_number?.message}>
              <input id="house_number" inputMode="numeric" className={inputClass} placeholder="10" aria-invalid={!!errors.house_number} {...register("house_number")} />
            </FormField>
            <FormField label="Корпус" htmlFor="housing_number" error={errors.housing_number?.message}>
              <input id="housing_number" inputMode="numeric" className={inputClass} placeholder="—" aria-invalid={!!errors.housing_number} {...register("housing_number")} />
            </FormField>
            {location && (
              <FormField label="Статус" htmlFor="location_status" error={errors.status?.message} className="sm:col-span-2">
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <SelectField
                      id="location_status"
                      value={field.value ?? ""}
                      onChange={(value) => field.onChange(value || undefined)}
                      options={options(LOCATION_STATUS)}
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
              {location ? "Сохранить" : "Добавить"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
