"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Box,
  Building2,
  Clock,
  Code2,
  DoorOpen,
  MapPin,
  Moon,
  PackageCheck,
  QrCode,
  Scale,
  Search,
  ShieldCheck,
  Sun,
  Truck,
  Warehouse,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { ICON_TONES, type IconTone } from "@/lib/tones";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "#services", label: "Услуги" },
  { href: "#business", label: "Бизнесу" },
  { href: "#how", label: "Как это работает" },
  { href: "#faq", label: "Вопросы" },
];

const STATS = [
  { value: "680+", label: "отделений по стране" },
  { value: "1–2 дня", label: "доставка между городами" },
  { value: "до 30 кг", label: "в отделении, тяжелее — грузом" },
  { value: "24/7", label: "выдача по QR-коду" },
];

const SERVICES: { icon: typeof Box; tone: IconTone; title: string; text: string; price: string }[] = [
  { icon: Building2, tone: "blue", title: "Отделение — Отделение", text: "Сдайте посылку в ближайшем отделении, получатель заберёт её в своём.", price: "от 4,50 BYN" },
  { icon: DoorOpen, tone: "green", title: "До двери", text: "Курьер привезёт посылку по адресу в удобный интервал.", price: "от 8,90 BYN" },
  { icon: Truck, tone: "purple", title: "Курьерский забор", text: "Заберём отправления у вас из офиса или со склада.", price: "от 6,00 BYN" },
  { icon: Scale, tone: "orange", title: "Крупногабарит", text: "Мебель, техника и грузы тяжелее 30 кг — отдельной машиной.", price: "по расчёту" },
];

const BUSINESS = [
  { icon: Banknote, title: "Наложенный платёж", text: "Принимаем оплату при получении и перечисляем деньги на ваш счёт." },
  { icon: Code2, title: "API и вебхуки", text: "Создавайте накладные и получайте статусы прямо из вашей системы." },
  { icon: Warehouse, title: "Фулфилмент", text: "Храним, комплектуем и отправляем заказы вашего интернет-магазина." },
  { icon: ShieldCheck, title: "Договор и отсрочка", text: "Персональные тарифы для юрлиц и закрывающие документы каждый месяц." },
];

const STEPS = [
  { icon: PackageCheck, title: "Оформите отправку", text: "Онлайн или в отделении — за пару минут." },
  { icon: Warehouse, title: "Сортировка", text: "Посылка проходит сортировочный центр и едет в нужный город." },
  { icon: MapPin, title: "Отслеживание", text: "Статусы приходят в SMS и Telegram на каждом этапе." },
  { icon: QrCode, title: "Получение по QR", text: "Покажите код в отделении — и посылка у вас." },
];

const FAQ = [
  { q: "Сколько хранится посылка в отделении?", a: "Бесплатно — 7 дней. Затем начисляется плата за хранение, а через 30 дней посылка возвращается отправителю." },
  { q: "Можно ли отправить посылку без упаковки?", a: "Да, в каждом отделении есть коробки и пакеты разных размеров." },
  { q: "Как работает наложенный платёж?", a: "Получатель оплачивает заказ при получении, а мы перечисляем деньги отправителю по договору." },
  { q: "Что делать, если посылка повреждена?", a: "Откажитесь от получения и оформите претензию в отделении — мы вернём посылку отправителю и разберёмся." },
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.5, ease: "easeOut" as const },
};

function SectionTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <motion.div {...fadeUp} className="mx-auto mb-12 max-w-2xl text-center">
      <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl dark:text-white">{title}</h2>
      {text && <p className="mt-3 text-gray-500 dark:text-gray-400">{text}</p>}
    </motion.div>
  );
}

function TrackingForm() {
  const [code, setCode] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!code.trim()) return;
        toast.info("Отслеживание скоро будет доступно", { description: `Трек-номер ${code.trim().toUpperCase()} сохранён.` });
      }}
      className="flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-xl shadow-gray-900/5 sm:flex-row dark:border-gray-700 dark:bg-gray-800 dark:shadow-black/30"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-400" />
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Трек-номер, например BY123456789"
          className="h-12 w-full rounded-xl bg-transparent pr-3 pl-11 text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
        />
      </div>
      <button
        type="submit"
        className="h-12 rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700"
      >
        Отследить
      </button>
    </form>
  );
}

function ParcelIllustration() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      <div className="absolute inset-8 rounded-full bg-gradient-to-br from-blue-500/30 to-violet-500/20 blur-3xl" />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="absolute inset-12 rounded-3xl border border-gray-200 bg-white/80 p-6 shadow-2xl backdrop-blur dark:border-gray-700 dark:bg-gray-800/80"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">BY 0428 1173 92</span>
          <span className="rounded-md bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-700 dark:bg-green-500/15 dark:text-green-400">
            В пути
          </span>
        </div>
        <div className="mt-5 space-y-4">
          {[
            { t: "Принята в отделении № 12", s: "Минск · 09:14", done: true },
            { t: "Сортировочный центр", s: "Минск · 13:40", done: true },
            { t: "Отправлена в Гомель", s: "сегодня · 18:05", done: true },
            { t: "Прибудет в отделение № 3", s: "завтра", done: false },
          ].map((step, i) => (
            <motion.div
              key={step.t}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.15 }}
              className="flex items-start gap-3"
            >
              <span
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                  step.done ? "bg-blue-600 text-white" : "border-2 border-dashed border-gray-300 dark:border-gray-600",
                )}
              >
                {step.done && <BadgeCheck className="size-3.5" />}
              </span>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{step.t}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{step.s}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="absolute top-2 right-2 flex size-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-xl shadow-orange-500/30"
      >
        <Box className="size-10" />
      </motion.div>
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
        className="absolute bottom-4 left-0 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-xl dark:border-gray-700 dark:bg-gray-800"
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          <QrCode className="size-5" />
        </span>
        <div>
          <p className="text-xs font-semibold text-gray-900 dark:text-white">Получение по QR</p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">без паспорта и очередей</p>
        </div>
      </motion.div>
    </div>
  );
}

export function Landing() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-900 dark:text-white">
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/80 backdrop-blur-lg dark:border-gray-700/80 dark:bg-gray-900/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Сменить тему"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              <Sun className="hidden size-4 dark:block" />
              <Moon className="size-4 dark:hidden" />
            </button>
            <Link href="/internal/login" className={buttonVariants({ variant: "outline", size: "lg", className: "hidden sm:inline-flex" })}>
              Для сотрудников
            </Link>
            <a href="#services" className={buttonVariants({ size: "lg", className: "px-4" })}>
              Отправить посылку
            </a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.15),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(139,92,246,0.12),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(127,127,127,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(127,127,127,0.07)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-blue-500" />
              </span>
              Доставка по всей Беларуси
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="mt-6 text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
            >
              Посылки, которые{" "}
              <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-violet-400">
                приходят вовремя
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="mt-5 max-w-lg text-lg text-gray-500 dark:text-gray-400"
            >
              Отправляйте из отделения или вызывайте курьера. Для интернет-магазинов — наложенный платёж, API и фулфилмент.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mt-8"
            >
              <TrackingForm />
            </motion.div>
          </div>
          <ParcelIllustration />
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50/60 dark:border-gray-800 dark:bg-gray-800/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <motion.div key={stat.label} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }} className="text-center">
              <p className="text-3xl font-extrabold text-gray-900 tabular-nums dark:text-white">{stat.value}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="services" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <SectionTitle eyebrow="Услуги" title="Отправьте как вам удобно" text="Четыре способа доставки — от конверта до шкафа." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service, i) => (
            <motion.div
              key={service.title}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.08 }}
              className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-gray-300 hover:shadow-xl hover:shadow-gray-900/5 dark:border-gray-700 dark:bg-gray-800/60 dark:hover:border-gray-600 dark:hover:shadow-black/30"
            >
              <span className={cn("flex size-12 items-center justify-center rounded-xl transition-transform group-hover:scale-110", ICON_TONES[service.tone])}>
                <service.icon className="size-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{service.title}</h3>
              <p className="mt-2 flex-1 text-sm text-gray-500 dark:text-gray-400">{service.text}</p>
              <p className="mt-5 text-sm font-semibold text-blue-600 dark:text-blue-400">{service.price}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="business" className="scroll-mt-20 bg-gray-50/60 py-20 dark:bg-gray-800/30">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <motion.div {...fadeUp}>
            <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">Бизнесу</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Логистика для интернет-магазинов</h2>
            <p className="mt-4 text-gray-500 dark:text-gray-400">
              Заключите договор и получите персональный тариф, курьерский забор со склада и ежедневные выплаты наложенного платежа.
            </p>
            <a href="#faq" className={buttonVariants({ size: "lg", className: "mt-8 h-11 px-5" })}>
              Стать клиентом <ArrowRight />
            </a>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-2">
            {BUSINESS.map((item, i) => (
              <motion.div
                key={item.title}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <item.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <SectionTitle eyebrow="Как это работает" title="Четыре шага до получателя" />
        <div className="relative grid gap-8 md:grid-cols-4">
          <div className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-blue-500/0 via-blue-500/50 to-blue-500/0 md:block" />
          {STEPS.map((step, i) => (
            <motion.div key={step.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.12 }} className="relative text-center">
              <span className="relative mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
                <step.icon className="size-6" />
                <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-white bg-gray-900 text-[11px] font-bold text-white dark:border-gray-900 dark:bg-white dark:text-gray-900">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-5 font-semibold">{step.title}</h3>
              <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{step.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 border-t border-gray-200 py-20 dark:border-gray-800">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionTitle eyebrow="Вопросы" title="Частые вопросы" />
          <div className="space-y-3">
            {FAQ.map((item, i) => (
              <motion.details
                key={item.q}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.05 }}
                className="group rounded-xl border border-gray-200 bg-white px-5 py-4 open:shadow-sm dark:border-gray-700 dark:bg-gray-800/60"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {item.q}
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-transform group-open:rotate-45 dark:bg-gray-700 dark:text-gray-300">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{item.a}</p>
              </motion.details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <motion.div
          {...fadeUp}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 px-8 py-14 text-center text-white sm:px-16"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_40%)]" />
          <Clock className="relative mx-auto size-10 opacity-80" />
          <h2 className="relative mt-4 text-3xl font-bold sm:text-4xl">Отделения работают без выходных</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-blue-100">
            Найдите ближайшее отделение и отправьте посылку уже сегодня.
          </p>
          <a
            href="#services"
            className="relative mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
          >
            Выбрать услугу <ArrowRight className="size-4" />
          </a>
        </motion.div>
      </section>

      <footer className="border-t border-gray-200 dark:border-gray-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-gray-500 sm:flex-row sm:px-6 dark:text-gray-400">
          <Logo size="sm" />
          <p>© 2026 Белбокс. Все права защищены.</p>
          <Link href="/internal/login" className="hover:text-gray-900 dark:hover:text-white">
            Вход для сотрудников
          </Link>
        </div>
      </footer>
    </div>
  );
}
