"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Briefcase, Eye, Loader2, ShieldCheck, UserRound } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/common/detail";
import { FormField, inputClass } from "@/components/common/form";
import { PermissionGuard } from "@/components/common/guards";
import { Page } from "@/components/common/page";
import { useCreateEmployee } from "@/features/hr/api";
import { RolePicker } from "@/features/hr/role-picker";
import { ibanSchema, phoneSchema, roleListSchema } from "@/features/hr/validation";
import { ApiError } from "@/lib/api";

const today = () => new Date().toISOString().slice(0, 10);

const schema = z.object({
  full_name: z.string().trim().min(3, "Укажите ФИО полностью"),
  email: z.email("Некорректный email"),
  password: z.string().min(8, "Минимум 8 символов"),
  roles: roleListSchema,
  start_date: z.string().min(1, "Укажите дату выхода"),
  phone_number: phoneSchema,
  personal_email: z.email("Некорректный email"),
  birth_date: z
    .string()
    .min(1, "Укажите дату рождения")
    .refine((value) => value < today(), "Дата рождения должна быть в прошлом"),
  address: z.string().trim().min(5, "Укажите адрес полностью"),
  iban: ibanSchema,
});

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

function NewEmployeeForm() {
  const router = useRouter();
  const create = useCreateEmployee();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Input, unknown, Output>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      roles: [],
      start_date: today(),
      phone_number: "",
      personal_email: "",
      birth_date: "",
      address: "",
      iban: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const employee = await create.mutateAsync(values);
      toast.success("Заявка на найм создана", { description: "Сотрудник появится в списке после одобрения." });
      router.push(`/internal/hr/employees/${employee.id}`);
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.errors).length) {
        for (const [field, messages] of Object.entries(error.errors)) {
          setError(field.split(".")[0] as FieldPath<Input>, { message: messages[0] });
        }
      }
      toast.error(error instanceof ApiError ? error.message : "Не удалось создать сотрудника");
    }
  });

  return (
    <Page
      breadcrumbs={[
        { label: "Персонал", href: "/internal/hr" },
        { label: "Сотрудники", href: "/internal/hr/employees" },
        { label: "Новый сотрудник" },
      ]}
      title="Новый сотрудник"
      description="После сохранения будет создана заявка на найм — её одобряет руководитель HR."
    >
      <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <Panel title="Личные данные" icon={<UserRound />}>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="ФИО" htmlFor="full_name" required error={errors.full_name?.message} className="sm:col-span-2">
                <input id="full_name" className={inputClass} placeholder="Иванов Иван Иванович" aria-invalid={!!errors.full_name} {...register("full_name")} />
              </FormField>
              <FormField label="Дата рождения" htmlFor="birth_date" required error={errors.birth_date?.message}>
                <input id="birth_date" type="date" max={today()} className={inputClass} aria-invalid={!!errors.birth_date} {...register("birth_date")} />
              </FormField>
              <FormField label="Мобильный телефон" htmlFor="phone_number" required error={errors.phone_number?.message}>
                <input id="phone_number" type="tel" className={inputClass} placeholder="+375 29 123-45-67" aria-invalid={!!errors.phone_number} {...register("phone_number")} />
              </FormField>
              <FormField label="Личный email" htmlFor="personal_email" required error={errors.personal_email?.message}>
                <input id="personal_email" type="email" className={inputClass} placeholder="ivanov@gmail.com" aria-invalid={!!errors.personal_email} {...register("personal_email")} />
              </FormField>
              <FormField label="IBAN для зарплаты" htmlFor="iban" required error={errors.iban?.message}>
                <input id="iban" className={`${inputClass} font-mono uppercase`} placeholder="BY00 ALFA 3012 0000 0000 0000 0000" aria-invalid={!!errors.iban} {...register("iban")} />
              </FormField>
              <FormField label="Адрес проживания" htmlFor="address" required error={errors.address?.message} className="sm:col-span-2">
                <input id="address" className={inputClass} placeholder="г. Минск, ул. Немига, д. 5, кв. 12" aria-invalid={!!errors.address} {...register("address")} />
              </FormField>
            </div>
          </Panel>

          <Panel title="Работа" icon={<Briefcase />}>
            <div className="space-y-5">
              <FormField label="Дата выхода на работу" htmlFor="start_date" required error={errors.start_date?.message} className="sm:max-w-xs">
                <input id="start_date" type="date" className={inputClass} aria-invalid={!!errors.start_date} {...register("start_date")} />
              </FormField>
              <FormField label="Роли" required error={errors.roles?.message}>
                <Controller
                  control={control}
                  name="roles"
                  render={({ field }) => <RolePicker value={field.value} onChange={field.onChange} invalid={!!errors.roles} />}
                />
              </FormField>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Доступ в систему" icon={<ShieldCheck />}>
            <div className="space-y-5">
              <FormField label="Рабочий email" htmlFor="email" required error={errors.email?.message} hint="Используется для входа">
                <input id="email" type="email" className={inputClass} placeholder="ivanov@belbox.by" autoComplete="off" aria-invalid={!!errors.email} {...register("email")} />
              </FormField>
              <FormField label="Временный пароль" htmlFor="password" required error={errors.password?.message} hint="Передайте сотруднику лично">
                <input id="password" type="password" className={inputClass} autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
              </FormField>
            </div>
          </Panel>

          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
            <p className="flex items-center gap-1.5 font-semibold">
              <Eye className="size-3.5" /> Что будет дальше
            </p>
            <p className="mt-1.5 leading-relaxed">
              Сотрудник получит статус «На согласовании». Вы станете его менеджером и сможете загрузить кадровые документы.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" className="h-10" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              Создать заявку
            </Button>
            <Link href="/internal/hr/employees" className={buttonVariants({ variant: "outline", size: "lg", className: "h-10" })}>
              Отмена
            </Link>
          </div>
        </div>
      </form>
    </Page>
  );
}

export default function NewEmployeePage() {
  return (
    <PermissionGuard permissions={["write:employees"]}>
      <NewEmployeeForm />
    </PermissionGuard>
  );
}
