"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { IconTone } from "@/lib/tones";
import { ICON_TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: IconTone;
  href?: string;
  loading?: boolean;
  index?: number;
}

export function MetricCard({ label, value, hint, icon: Icon, tone = "blue", href, loading, index = 0 }: MetricCardProps) {
  const body = (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className={cn(
        "group relative h-full rounded-xl border border-gray-200 bg-white p-5 transition-all duration-200 dark:border-gray-700 dark:bg-gray-800",
        href && "hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md hover:shadow-gray-900/5 dark:hover:border-gray-600 dark:hover:shadow-black/20",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          {loading ? (
            <div className="h-9 w-16 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          ) : (
            <p className="text-3xl font-bold text-gray-900 tabular-nums dark:text-white">{value}</p>
          )}
          {hint && <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", ICON_TONES[tone])}>
          <Icon className="size-5" />
        </span>
      </div>
      {href && (
        <ArrowUpRight className="absolute right-3 bottom-3 size-4 text-gray-300 transition-colors group-hover:text-blue-500 dark:text-gray-600 dark:group-hover:text-blue-400" />
      )}
    </motion.div>
  );
  return href ? (
    <Link href={href} className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
      {body}
    </Link>
  ) : (
    body
  );
}
