"use client";

import { Controller, useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Package } from "lucide-react";
import { FormField, SelectField, inputClass } from "@/components/common/form";
import {
  PricingDialog,
  UnitInput,
  centsToInput,
  defaultPeriod,
  moneySchema,
  periodShape,
  withPeriodCheck,
} from "@/features/system/pricing-ui";
import { packageTariffs } from "@/features/system/pricing-api";
import { ApiError } from "@/lib/api";
import { toastError } from "@/lib/notify";
import type { PackageTariff } from "@/lib/types";

const schema = withPeriodCheck(
  z.object({
    is_business: z.enum(["0", "1"]),
    name: z.string().trim().min(1, "Укажите название").max(255),
    subtitle: z.string().trim().min(1, "Укажите вариант").max(255),
    price: moneySchema,
    ...periodShape,
  }),
);

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

interface Props {
  packageTariff?: PackageTariff;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canDelete?: boolean;
}

export function PackageTariffFormDialog({ packageTariff, open, onOpenChange, canDelete }: Props) {
  const save = packageTariffs.useSave(packageTariff?.id);
  const remove = packageTariffs.useDelete();
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Input, unknown, Output>({
    resolver: zodResolver(schema),
    values: packageTariff
      ? {
          is_business: packageTariff.is_business ? "1" : "0",
          name: packageTariff.name,
          subtitle: packageTariff.subtitle,
          price: centsToInput(packageTariff.price_cops),
          available_from: packageTariff.available_from,
          available_to: packageTariff.available_to,
        }
      : { is_business: "0", name: "", subtitle: "", price: "", ...defaultPeriod() },
  });

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next && !packageTariff) reset();
  };

  const onSubmit = handleSubmit(async (v) => {
    try {
      await save.mutateAsync({
        is_business: v.is_business === "1",
        name: v.name,
        subtitle: v.subtitle,
        price_cops: v.price,
        available_from: v.available_from,
        available_to: v.available_to,
      });
      toast.success(packageTariff ? "Упаковка обновлена" : "Упаковка добавлена");
      close(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, messages] of Object.entries(error.errors)) {
          setError(field === "price_cops" ? "price" : (field as FieldPath<Input>), { message: messages[0] });
        }
      }
      toastError(error);
    }
  });

  return (
    <PricingDialog
      open={open}
      onOpenChange={close}
      icon={<Package />}
      title={packageTariff ? "Редактирование упаковки" : "Новая упаковка"}
      description="Коробки, пакеты и конверты, которые продаются в отделениях"
      submitting={isSubmitting}
      submitLabel={packageTariff ? "Сохранить" : "Добавить"}
      onSubmit={onSubmit}
      onDelete={
        packageTariff && canDelete
          ? async () => {
              try {
                await remove.mutateAsync(packageTariff.id);
                toast.success("Упаковка удалена");
              } catch (error) {
                toastError(error);
                throw error;
              }
            }
          : undefined
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Название" htmlFor="package_name" required error={errors.name?.message}>
          <input id="package_name" className={inputClass} placeholder="Коробка" aria-invalid={!!errors.name} {...register("name")} />
        </FormField>
        <FormField label="Вариант" htmlFor="package_subtitle" required error={errors.subtitle?.message}>
          <input id="package_subtitle" className={inputClass} placeholder="S (до 2 кг)" aria-invalid={!!errors.subtitle} {...register("subtitle")} />
        </FormField>
        <FormField label="Клиенты" htmlFor="package_client" required>
          <Controller
            control={control}
            name="is_business"
            render={({ field }) => (
              <SelectField
                id="package_client"
                value={field.value}
                onChange={(value) => field.onChange(value || "0")}
                options={[
                  { value: "0", label: "Физ. лица" },
                  { value: "1", label: "Юр. лица" },
                ]}
              />
            )}
          />
        </FormField>
        <FormField label="Цена" htmlFor="package_price" required error={errors.price?.message}>
          <UnitInput id="package_price" unit="BYN" placeholder="1,50" className={inputClass} aria-invalid={!!errors.price} {...register("price")} />
        </FormField>
        <FormField label="Действует с" htmlFor="package_from" required error={errors.available_from?.message}>
          <input id="package_from" type="date" className={inputClass} aria-invalid={!!errors.available_from} {...register("available_from")} />
        </FormField>
        <FormField label="Действует по" htmlFor="package_to" required error={errors.available_to?.message}>
          <input id="package_to" type="date" className={inputClass} aria-invalid={!!errors.available_to} {...register("available_to")} />
        </FormField>
      </div>
    </PricingDialog>
  );
}
