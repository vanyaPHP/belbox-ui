"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "motion/react";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, PackageCheck, ShieldCheck, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { FormField, inputClass } from "@/components/common/form";
import { translateMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

const schema = z.object({
  email: z.email("Введите корректный email"),
  password: z.string().min(1, "Введите пароль"),
});

type Values = z.infer<typeof schema>;

const HIGHLIGHTS = [
  { icon: Users, title: "Персонал", text: "Найм, кадровые документы и структура подчинения" },
  { icon: Truck, title: "Автопарк и сеть", text: "Транспорт, отделения и склады в одном справочнике" },
  { icon: ShieldCheck, title: "Доступ по ролям", text: "Каждый видит только то, что нужно для работы" },
];

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }).catch(() => null);

    if (!response?.ok) {
      const data = await response?.json().catch(() => ({}));
      const message = data?.error ?? data?.message;
      setServerError(message ? translateMessage(message) : "Не удалось войти. Попробуйте позже.");
      return;
    }

    router.replace(next);
    router.refresh();
  });

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] dark:bg-gray-900">
      <div className="relative flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft className="size-4" /> На сайт
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12"
        >
          <span className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
            <Lock className="size-3" /> Внутренняя система
          </span>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Вход для сотрудников</h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Используйте корпоративную почту и пароль, выданные администратором.
          </p>

          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
            <FormField label="Рабочий email" htmlFor="email" error={errors.email?.message}>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="name@belbox.by"
                  aria-invalid={!!errors.email}
                  className={cn(inputClass, "h-11 pl-10")}
                  {...register("email")}
                />
              </div>
            </FormField>

            <FormField label="Пароль" htmlFor="password" error={errors.password?.message}>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={!!errors.password}
                  className={cn(inputClass, "h-11 pr-10 pl-10")}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1.5 text-gray-400 transition-colors hover:text-gray-700 dark:hover:text-gray-200"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </FormField>

            {serverError && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                {serverError}
              </motion.p>
            )}

            <Button type="submit" disabled={isSubmitting} className="h-11 w-full text-sm font-semibold">
              {isSubmitting && <Loader2 className="animate-spin" />}
              Войти
            </Button>
          </form>
        </motion.div>

        <p className="text-xs text-gray-400 dark:text-gray-500">© 2026 Белбокс. Только для сотрудников.</p>
      </div>

      <div className="relative hidden overflow-hidden border-l border-gray-200 bg-gray-50 lg:block dark:border-gray-700 dark:bg-gray-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.25),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(139,92,246,0.22),transparent_45%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(127,127,127,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(127,127,127,0.08)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]" />

        <div className="relative flex h-full flex-col justify-center px-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-10 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-xl shadow-blue-500/30"
          >
            <motion.span animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}>
              <PackageCheck className="size-8" />
            </motion.span>
          </motion.div>
          <h2 className="max-w-md text-4xl leading-tight font-bold text-gray-900 dark:text-white">
            Всё для работы сети — в одном окне
          </h2>
          <p className="mt-4 max-w-md text-gray-500 dark:text-gray-400">
            Единое рабочее пространство для отделений, складов, водителей и офиса.
          </p>
          <div className="mt-10 max-w-md space-y-3">
            {HIGHLIGHTS.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1, duration: 0.4 }}
                className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white/70 p-4 backdrop-blur dark:border-gray-700 dark:bg-gray-900/50"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <item.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
