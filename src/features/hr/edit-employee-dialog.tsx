"use client";

import { useState } from "react";
import { Controller, useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AsyncPicker } from "@/components/common/async-picker";
import { FormField, inputClass } from "@/components/common/form";
import { useSession } from "@/components/session/session-provider";
import { useUpdateEmployee, type UpdateEmployeePayload } from "@/features/hr/api";
import { useEmployeeOptions, useLocationOptions, useVehicleOptions } from "@/features/hr/picker-options";
import { RolePicker } from "@/features/hr/role-picker";
import { ibanSchema, normalizeIban, phoneSchema, roleListSchema } from "@/features/hr/validation";
import { ApiError } from "@/lib/api";
import type { Employee, EmployeeMetadata } from "@/lib/types";

export function employeeMetadata(employee: Employee): EmployeeMetadata {
  return Array.isArray(employee.metadata) ? {} : employee.metadata;
}

const schema = z.object({
  full_name: z.string().trim().min(3, "Укажите ФИО полностью"),
  phone_number: phoneSchema,
  personal_email: z.email("Некорректный email"),
  address: z.string().trim().min(5, "Укажите адрес полностью"),
  iban: ibanSchema,
  roles: roleListSchema,
  head_id: z.string().nullable(),
  location_id: z.string().nullable(),
  vehicle_id: z.string().nullable(),
});

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

interface Props {
  employee: Employee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locationLabel?: string;
  vehicleLabel?: string;
}

export function EditEmployeeDialog({ employee, open, onOpenChange, locationLabel, vehicleLabel }: Props) {
  const { can } = useSession();
  const update = useUpdateEmployee(employee.id);
  const metadata = employeeMetadata(employee);
  const [labels, setLabels] = useState<Record<string, string | undefined>>({});

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Input, unknown, Output>({
    resolver: zodResolver(
      schema.refine((v) => v.head_id !== employee.id, { path: ["head_id"], message: "Нельзя назначить самого себя" }),
    ),
    values: {
      full_name: employee.user?.full_name ?? "",
      phone_number: employee.phone_number ?? "",
      personal_email: employee.personal_email ?? "",
      address: employee.address,
      iban: employee.iban ?? "",
      roles: employee.user?.roles ?? [],
      head_id: employee.head?.id ?? null,
      location_id: metadata.location_id ?? null,
      vehicle_id: metadata.vehicle_id ?? null,
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const payload: UpdateEmployeePayload = {};
    if (v.full_name !== employee.user?.full_name) payload.full_name = v.full_name;
    if (v.phone_number !== employee.phone_number) payload.phone_number = v.phone_number;
    if (v.personal_email !== employee.personal_email) payload.personal_email = v.personal_email;
    if (v.address !== employee.address) payload.address = v.address;
    if (v.iban !== normalizeIban(employee.iban ?? "")) payload.iban = v.iban;
    if ([...v.roles].sort().join() !== [...(employee.user?.roles ?? [])].sort().join()) payload.roles = v.roles;
    if (v.head_id && v.head_id !== employee.head?.id) payload.head_id = v.head_id;
    if (v.location_id !== (metadata.location_id ?? null) || v.vehicle_id !== (metadata.vehicle_id ?? null)) {
      payload.metadata = { location_id: v.location_id, vehicle_id: v.vehicle_id };
    }

    if (Object.keys(payload).length === 0) {
      toast.info("Изменений нет");
      onOpenChange(false);
      return;
    }

    try {
      await update.mutateAsync(payload);
      toast.success("Данные сотрудника обновлены");
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, messages] of Object.entries(error.errors)) {
          const name = field.startsWith("metadata.") ? field.slice(9) : field.split(".")[0];
          setError(name as FieldPath<Input>, { message: messages[0] });
        }
      }
      toast.error(error instanceof ApiError ? error.message : "Не удалось сохранить изменения");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <div className="flex items-start gap-3 border-b border-gray-200 px-6 py-5 dark:border-gray-700">
          <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <Pencil className="size-4" />
          </span>
          <div>
            <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-white">Редактирование сотрудника</DialogTitle>
            <DialogDescription>{employee.user?.full_name}</DialogDescription>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
          <div className="scrollbar-thin max-h-[calc(90vh-170px)] space-y-6 overflow-y-auto px-6 py-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="ФИО" htmlFor="edit_full_name" error={errors.full_name?.message} className="sm:col-span-2">
                <input id="edit_full_name" className={inputClass} aria-invalid={!!errors.full_name} {...register("full_name")} />
              </FormField>
              <FormField label="Мобильный телефон" htmlFor="edit_phone" error={errors.phone_number?.message}>
                <input id="edit_phone" type="tel" className={inputClass} aria-invalid={!!errors.phone_number} {...register("phone_number")} />
              </FormField>
              <FormField label="Личный email" htmlFor="edit_personal_email" error={errors.personal_email?.message}>
                <input id="edit_personal_email" type="email" className={inputClass} aria-invalid={!!errors.personal_email} {...register("personal_email")} />
              </FormField>
              <FormField label="Адрес проживания" htmlFor="edit_address" error={errors.address?.message} className="sm:col-span-2">
                <input id="edit_address" className={inputClass} aria-invalid={!!errors.address} {...register("address")} />
              </FormField>
              <FormField label="IBAN" htmlFor="edit_iban" error={errors.iban?.message} className="sm:col-span-2">
                <input id="edit_iban" className={`${inputClass} font-mono uppercase`} aria-invalid={!!errors.iban} {...register("iban")} />
              </FormField>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Руководитель" htmlFor="edit_head" error={errors.head_id?.message} className="sm:col-span-2">
                <Controller
                  control={control}
                  name="head_id"
                  render={({ field }) => (
                    <AsyncPicker
                      id="edit_head"
                      value={field.value}
                      selectedLabel={labels.head ?? employee.head?.full_name ?? undefined}
                      placeholder="Не назначен"
                      searchPlaceholder="Поиск по ФИО…"
                      clearable={false}
                      onChange={(value, option) => {
                        field.onChange(value);
                        setLabels((l) => ({ ...l, head: option?.label }));
                      }}
                      useOptions={useEmployeeOptions}
                    />
                  )}
                />
              </FormField>
              {can("read:locations") && (
                <FormField label="Локация" htmlFor="edit_location" error={errors.location_id?.message}>
                  <Controller
                    control={control}
                    name="location_id"
                    render={({ field }) => (
                      <AsyncPicker
                        id="edit_location"
                        value={field.value}
                        selectedLabel={labels.location ?? locationLabel}
                        placeholder="Не закреплена"
                        searchPlaceholder="Номер отделения…"
                        onChange={(value, option) => {
                          field.onChange(value);
                          setLabels((l) => ({ ...l, location: option?.label }));
                        }}
                        useOptions={useLocationOptions}
                      />
                    )}
                  />
                </FormField>
              )}
              {can("read:vehicles") && (
                <FormField label="Транспорт" htmlFor="edit_vehicle" error={errors.vehicle_id?.message}>
                  <Controller
                    control={control}
                    name="vehicle_id"
                    render={({ field }) => (
                      <AsyncPicker
                        id="edit_vehicle"
                        value={field.value}
                        selectedLabel={labels.vehicle ?? vehicleLabel}
                        placeholder="Не закреплён"
                        searchPlaceholder="Гос. номер…"
                        onChange={(value, option) => {
                          field.onChange(value);
                          setLabels((l) => ({ ...l, vehicle: option?.label }));
                        }}
                        useOptions={useVehicleOptions}
                      />
                    )}
                  />
                </FormField>
              )}
            </div>

            <FormField label="Роли" error={errors.roles?.message}>
              <Controller
                control={control}
                name="roles"
                render={({ field }) => <RolePicker value={field.value} onChange={field.onChange} invalid={!!errors.roles} />}
              />
            </FormField>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50/60 px-6 py-4 sm:flex-row sm:justify-end dark:border-gray-700 dark:bg-gray-900/30">
            <Button type="button" variant="outline" size="lg" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              Сохранить
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
