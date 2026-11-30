"use client";

import { Controller, useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Scale } from "lucide-react";
import { FormField, SelectField, inputClass } from "@/components/common/form";
import {
  PricingDialog,
  UnitInput,
  centsToInput,
  defaultPeriod,
  gramsToInput,
  moneySchema,
  periodShape,
  weightSchema,
  withPeriodCheck,
} from "@/features/system/pricing-ui";
import { tariffs } from "@/features/system/pricing-api";
import { ApiError } from "@/lib/api";
import { DELIVERY_TYPE, options } from "@/lib/labels";
import { toastError } from "@/lib/notify";
import type { DeliveryType, Tariff } from "@/lib/types";

const schema = withPeriodCheck(
  z.object({
    is_business: z.enum(["0", "1"]),
    delivery_type: z.string().refine((v) => v in DELIVERY_TYPE, "Выберите тип доставки"),
    min_weight: weightSchema,
    max_weight: weightSchema,
    price: moneySchema,
    ...periodShape,
  }),
).refine((v) => v.max_weight > v.min_weight, { path: ["max_weight"], message: "Должен быть больше минимального" });

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

const SERVER_FIELDS: Record<string, FieldPath<Input>> = {
  min_weight_grams: "min_weight",
  max_weight_grams: "max_weight",
  price_cops: "price",
};

interface Props {
  tariff?: Tariff;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canDelete?: boolean;
}

export function TariffFormDialog({ tariff, open, onOpenChange, canDelete }: Props) {
  const save = tariffs.useSave(tariff?.id);
  const remove = tariffs.useDelete();
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Input, unknown, Output>({
    resolver: zodResolver(schema),
    values: tariff
      ? {
          is_business: tariff.is_business ? "1" : "0",
          delivery_type: tariff.delivery_type,
          min_weight: gramsToInput(tariff.min_weight_grams),
          max_weight: gramsToInput(tariff.max_weight_grams),
          price: centsToInput(tariff.price_cops),
          available_from: tariff.available_from,
          available_to: tariff.available_to,
        }
      : { is_business: "0", delivery_type: "point_point", min_weight: "", max_weight: "", price: "", ...defaultPeriod() },
  });

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next && !tariff) reset();
  };

  const onSubmit = handleSubmit(async (v) => {
    try {
      await save.mutateAsync({
        is_business: v.is_business === "1",
        delivery_type: v.delivery_type as DeliveryType,
        min_weight_grams: v.min_weight,
        max_weight_grams: v.max_weight,
        price_cops: v.price,
        available_from: v.available_from,
        available_to: v.available_to,
      });
      toast.success(tariff ? "Тариф обновлён" : "Тариф добавлен");
      close(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, messages] of Object.entries(error.errors)) {
          setError(SERVER_FIELDS[field] ?? (field as FieldPath<Input>), { message: messages[0] });
        }
      }
      toastError(error);
    }
  });

  return (
    <PricingDialog
      open={open}
      onOpenChange={close}
      icon={<Scale />}
      title={tariff ? "Редактирование тарифа" : "Новый тариф"}
      description="Стоимость пересылки посылки в зависимости от веса"
      submitting={isSubmitting}
      submitLabel={tariff ? "Сохранить" : "Добавить"}
      onSubmit={onSubmit}
      onDelete={
        tariff && canDelete
          ? async () => {
              try {
                await remove.mutateAsync(tariff.id);
                toast.success("Тариф удалён");
              } catch (error) {
                toastError(error);
                throw error;
              }
            }
          : undefined
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Клиенты" htmlFor="tariff_client" required>
          <Controller
            control={control}
            name="is_business"
            render={({ field }) => (
              <SelectField
                id="tariff_client"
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
        <FormField label="Тип доставки" htmlFor="tariff_delivery" required error={errors.delivery_type?.message}>
          <Controller
            control={control}
            name="delivery_type"
            render={({ field }) => (
              <SelectField
                id="tariff_delivery"
                value={field.value as DeliveryType}
                onChange={field.onChange}
                options={options(DELIVERY_TYPE)}
                invalid={!!errors.delivery_type}
              />
            )}
          />
        </FormField>
        <FormField label="Вес от" htmlFor="min_weight" required error={errors.min_weight?.message}>
          <UnitInput id="min_weight" unit="кг" placeholder="0,01" className={inputClass} aria-invalid={!!errors.min_weight} {...register("min_weight")} />
        </FormField>
        <FormField label="Вес до" htmlFor="max_weight" required error={errors.max_weight?.message}>
          <UnitInput id="max_weight" unit="кг" placeholder="1" className={inputClass} aria-invalid={!!errors.max_weight} {...register("max_weight")} />
        </FormField>
        <FormField label="Цена" htmlFor="tariff_price" required error={errors.price?.message} className="sm:col-span-2">
          <UnitInput id="tariff_price" unit="BYN" placeholder="5,91" className={inputClass} aria-invalid={!!errors.price} {...register("price")} />
        </FormField>
        <FormField label="Действует с" htmlFor="tariff_from" required error={errors.available_from?.message}>
          <input id="tariff_from" type="date" className={inputClass} aria-invalid={!!errors.available_from} {...register("available_from")} />
        </FormField>
        <FormField label="Действует по" htmlFor="tariff_to" required error={errors.available_to?.message}>
          <input id="tariff_to" type="date" className={inputClass} aria-invalid={!!errors.available_to} {...register("available_to")} />
        </FormField>
      </div>
    </PricingDialog>
  );
}
