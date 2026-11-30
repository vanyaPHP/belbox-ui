"use client";

import Link from "next/link";
import { Fragment } from "react";
import { motion } from "motion/react";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Навигационная цепочка" className="flex flex-wrap items-center gap-1.5 text-sm">
      <Link
        href="/internal"
        className="flex items-center text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        aria-label="Главная"
      >
        <Home className="size-4" />
      </Link>
      {items.map((item, index) => (
        <Fragment key={`${item.label}-${index}`}>
          <ChevronRight className="size-3.5 text-gray-400 dark:text-gray-600" />
          {item.href && index < items.length - 1 ? (
            <Link
              href={item.href}
              className="text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-500 dark:text-gray-400">{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

interface PageProps {
  breadcrumbs: Crumb[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Page({ breadcrumbs, title, description, actions, children, className }: PageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn("mx-auto max-w-7xl px-4 py-6 sm:px-6 2xl:px-0", className)}
    >
      <div className="pb-6">
        <Breadcrumbs items={breadcrumbs} />
      </div>
      {(title || actions) && (
        <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            {title && <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">{title}</h1>}
            {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </motion.div>
  );
}
