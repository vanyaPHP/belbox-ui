"use client";

import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Receipt } from "lucide-react";
import { FormField, SelectField, inputClass } from "@/components/common/form";
import {
  PricingDialog,
  UnitInput,
  centsToInput,
  defaultPeriod,
  moneySchema,
  percentSchema,
  periodShape,
  tenthsToInput,
  withPeriodCheck,
} from "@/features/system/pricing-ui";
import { additionalCharges } from "@/features/system/pricing-api";
import { ApiError } from "@/lib/api";
import { CALCULATION_TYPE, DELIVERY_TYPE, options } from "@/lib/labels";
import { toastError } from "@/lib/notify";
import type { AdditionalCharge, CalculationType, DeliveryType } from "@/lib/types";

const schema = withPeriodCheck(
  z.object({
    is_business: z.enum(["0", "1"]),
    name: z.string().trim().min(1, "Укажите название").max(255),
    calculation_type: z.string().refine((v) => v in CALCULATION_TYPE, "Выберите тип расчёта"),
    delivery_type: z.string(),
    amount: z.string(),
    ...periodShape,
  }),
).superRefine((v, ctx) => {
  const result = (v.calculation_type === "fixed" ? moneySchema : percentSchema).safeParse(v.amount);
  if (!result.success) {
    ctx.addIssue({ code: "custom", path: ["amount"], message: result.error.issues[0]?.message ?? "Некорректное значение" });
  }
});

type Values = z.infer<typeof schema>;

const SERVER_FIELDS: Record<string, FieldPath<Values>> = {
  percentage_value: "amount",
  price_cops: "amount",
};

interface Props {
  charge?: AdditionalCharge;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canDelete?: boolean;
}

export function AdditionalChargeFormDialog({ charge, open, onOpenChange, canDelete }: Props) {
  const save = additionalCharges.useSave(charge?.id);
  const remove = additionalCharges.useDelete();
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    values: charge
      ? {
          is_business: charge.is_business ? "1" : "0",
          name: charge.name,
          calculation_type: charge.calculation_type,
          delivery_type: charge.delivery_type ?? "",
          amount:
            charge.calculation_type === "fixed" ? centsToInput(charge.price_cops) : tenthsToInput(charge.percentage_value),
          available_from: charge.available_from,
          available_to: charge.available_to,
        }
      : {
          is_business: "0",
          name: "",
          calculation_type: "fixed",
          delivery_type: "",
          amount: "",
          ...defaultPeriod(),
        },
  });
  const isFixed = useWatch({ control, name: "calculation_type" }) === "fixed";

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next && !charge) reset();
  };

  const onSubmit = handleSubmit(async (v) => {
    const fixed = v.calculation_type === "fixed";
    try {
      await save.mutateAsync({
        is_business: v.is_business === "1",
        name: v.name,
        calculation_type: v.calculation_type as CalculationType,
        delivery_type: (v.delivery_type || null) as DeliveryType | null,
        percentage_value: fixed ? null : percentSchema.parse(v.amount),
        price_cops: fixed ? moneySchema.parse(v.amount) : null,
        available_from: v.available_from,
        available_to: v.available_to,
      });
      toast.success(charge ? "Услуга обновлена" : "Услуга добавлена");
      close(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, messages] of Object.entries(error.errors)) {
          setError(SERVER_FIELDS[field] ?? (field as FieldPath<Values>), { message: messages[0] });
        }
      }
      toastError(error);
    }
  });

  return (
    <PricingDialog
      open={open}
      onOpenChange={close}
      icon={<Receipt />}
      title={charge ? "Редактирование услуги" : "Новая дополнительная услуга"}
      description="Надбавки к тарифу: объявленная ценность, хрупкое, опись и т. п."
      submitting={isSubmitting}
      submitLabel={charge ? "Сохранить" : "Добавить"}
      onSubmit={onSubmit}
      onDelete={
        charge && canDelete
          ? async () => {
              try {
                await remove.mutateAsync(charge.id);
                toast.success("Услуга удалена");
              } catch (error) {
                toastError(error);
                throw error;
              }
            }
          : undefined
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Название" htmlFor="charge_name" required error={errors.name?.message} className="sm:col-span-2">
          <input
            id="charge_name"
            className={inputClass}
            placeholder="За объявленную ценность посылки"
            aria-invalid={!!errors.name}
            {...register("name")}
          />
        </FormField>
        <FormField label="Тип расчёта" htmlFor="charge_calculation" required error={errors.calculation_type?.message}>
          <Controller
            control={control}
            name="calculation_type"
            render={({ field }) => (
              <SelectField
                id="charge_calculation"
                value={field.value as CalculationType}
                onChange={field.onChange}
                options={options(CALCULATION_TYPE)}
                invalid={!!errors.calculation_type}
              />
            )}
          />
        </FormField>
        <FormField
          label={isFixed ? "Сумма" : "Процент"}
          htmlFor="charge_amount"
          required
          error={errors.amount?.message}
          hint={isFixed ? undefined : "С точностью до 0,1 %"}
        >
          <UnitInput
            id="charge_amount"
            unit={isFixed ? "BYN" : "%"}
            placeholder={isFixed ? "1,50" : "1,5"}
            className={inputClass}
            aria-invalid={!!errors.amount}
            {...register("amount")}
          />
        </FormField>
        <FormField label="Тип доставки" htmlFor="charge_delivery">
          <Controller
            control={control}
            name="delivery_type"
            render={({ field }) => (
              <SelectField
                id="charge_delivery"
                value={field.value as DeliveryType | ""}
                onChange={field.onChange}
                options={options(DELIVERY_TYPE)}
                emptyLabel="Любой"
              />
            )}
          />
        </FormField>
        <FormField label="Клиенты" htmlFor="charge_client" required>
          <Controller
            control={control}
            name="is_business"
            render={({ field }) => (
              <SelectField
                id="charge_client"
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
        <FormField label="Действует с" htmlFor="charge_from" required error={errors.available_from?.message}>
          <input id="charge_from" type="date" className={inputClass} aria-invalid={!!errors.available_from} {...register("available_from")} />
        </FormField>
        <FormField label="Действует по" htmlFor="charge_to" required error={errors.available_to?.message}>
          <input id="charge_to" type="date" className={inputClass} aria-invalid={!!errors.available_to} {...register("available_to")} />
        </FormField>
      </div>
    </PricingDialog>
  );
}
