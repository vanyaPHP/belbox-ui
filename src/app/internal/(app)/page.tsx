"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { GripVertical, Sparkles } from "lucide-react";
import { Page } from "@/components/common/page";
import { StageBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { APPS, UPCOMING_APPS, type AppDefinition } from "@/config/apps";
import { greeting } from "@/lib/format";
import { ICON_TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";

type CardApp = Pick<AppDefinition, "id" | "name" | "icon" | "tone" | "category"> & {
  href?: string;
  stage?: AppDefinition["stage"];
};

function AppCard({ app, index }: { app: CardApp; index: number }) {
  const disabled = !app.href;
  const content = (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.05 + index * 0.04, duration: 0.3, ease: "easeOut" }}
      className={cn(
        "group relative flex h-[92px] w-full flex-col items-center justify-center gap-2.5 overflow-hidden rounded-xl border p-4 text-center transition-all duration-200 sm:w-[140px]",
        "border-gray-200 bg-white dark:border-gray-700/60 dark:bg-gray-800/40",
        disabled
          ? "cursor-not-allowed opacity-50"
          : "hover:-translate-y-0.5 hover:border-gray-300 hover:bg-gray-50/80 hover:shadow-md hover:shadow-gray-900/5 dark:hover:border-gray-600 dark:hover:bg-gray-800/70 dark:hover:shadow-black/20",
      )}
    >
      {app.stage && (
        <span className="absolute top-2 left-2">
          <StageBadge stage={app.stage} />
        </span>
      )}
      <GripVertical className="absolute top-2 right-2 size-3 text-gray-300 dark:text-gray-600" />
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-lg transition-transform duration-200",
          ICON_TONES[app.tone],
          !disabled && "group-hover:scale-110",
        )}
      >
        <app.icon className="size-5" />
      </span>
      <span className="w-full truncate text-sm font-medium text-gray-900 dark:text-white">{app.name}</span>
    </motion.div>
  );

  return disabled ? (
    <div title="Скоро">{content}</div>
  ) : (
    <Link href={app.href!} className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
      {content}
    </Link>
  );
}

function groupByCategory(apps: CardApp[]) {
  const groups = new Map<string, CardApp[]>();
  for (const app of apps) groups.set(app.category, [...(groups.get(app.category) ?? []), app]);
  return [...groups.entries()];
}

export default function HomePage() {
  const { user, canAccessApp } = useSession();
  const available = APPS.filter(canAccessApp);
  const firstName = user.full_name.split(/\s+/)[0];
  let index = 0;

  return (
    <Page breadcrumbs={[{ label: "Рабочий стол" }]}>
      <div className="pb-8">
        <motion.h1
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-gray-900 dark:text-white"
        >
          {greeting()}, {firstName}
        </motion.h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Ваши приложения</p>
      </div>

      {available.length === 0 && (
        <div className="mb-10 flex items-center gap-4 rounded-xl border border-dashed border-gray-300 bg-white p-6 dark:border-gray-700 dark:bg-gray-800/40">
          <span className="flex size-10 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            <Sparkles className="size-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">Пока нет доступных приложений</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Для вашей роли приложения ещё не подключены. Обратитесь к администратору.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
        {groupByCategory(available.map((app) => ({ ...app }))).map(([category, apps]) => (
          <section key={category}>
            <h2 className="mb-3 text-[11px] font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
              {category}
            </h2>
            <div className="flex flex-wrap gap-3">
              {apps.map((app) => (
                <AppCard key={app.id} app={app} index={index++} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 border-t border-gray-200 pt-8 dark:border-gray-700/60">
        <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
          В разработке
        </h2>
        <p className="mb-4 text-xs text-gray-400 dark:text-gray-500">Эти модули появятся в следующих релизах.</p>
        <div className="flex flex-wrap gap-3">
          {UPCOMING_APPS.map((app) => (
            <AppCard key={app.id} app={{ ...app, stage: "soon" }} index={index++} />
          ))}
        </div>
      </div>
    </Page>
  );
}
