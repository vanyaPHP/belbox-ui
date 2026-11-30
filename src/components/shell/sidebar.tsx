"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useSession } from "@/components/session/session-provider";
import { visibleNavItems, type AppDefinition, type NavItem } from "@/config/apps";
import { cn } from "@/lib/utils";

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "v0.1.0";
const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV ?? "development";

const ENV_BADGES: Record<string, { label: string; className: string }> = {
  development: {
    label: "РАЗРАБОТКА",
    className: "border-green-600/60 bg-green-600/15 text-green-700 dark:border-green-500/50 dark:bg-green-500/15 dark:text-green-400",
  },
  staging: {
    label: "ТЕСТИРОВАНИЕ",
    className: "border-yellow-500/60 bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  },
};

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

interface SidebarProps {
  app: AppDefinition;
  collapsed?: boolean;
  onNavigate?: () => void;
  layoutId?: string;
}

export function SidebarContent({ app, collapsed = false, onNavigate, layoutId = "sidebar-active" }: SidebarProps) {
  const pathname = usePathname();
  const { can, hasRole } = useSession();

  const sections = app.sections
    .map((section) => ({ ...section, items: visibleNavItems(section.items, can, hasRole) }))
    .filter((section) => section.items.length > 0);

  const action = app.primaryAction && can(...app.primaryAction.permissions) ? app.primaryAction : null;
  const env = ENV_BADGES[APP_ENV];

  return (
    <div className="flex h-full flex-col">
      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 pt-4 pb-4">
        {action && (
          <Link
            href={action.href}
            onClick={onNavigate}
            className={cn(
              "mb-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-700 text-sm font-medium text-white shadow-sm shadow-blue-900/20 transition-all hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:outline-none dark:bg-blue-600 dark:hover:bg-blue-700",
              collapsed && "mx-auto size-10",
            )}
            title={collapsed ? action.title : undefined}
          >
            <Plus className="size-4" />
            {!collapsed && action.title}
          </Link>
        )}

        {sections.map((section, index) => (
          <div key={section.title ?? index} className={cn(index > 0 && "pt-3")}>
            {section.title &&
              (collapsed ? (
                index > 0 && <div className="mx-auto my-2 h-px w-6 bg-gray-200 dark:bg-gray-700" />
              ) : (
                <p className="px-3 pt-1 pb-1.5 text-[11px] font-semibold tracking-wider text-gray-400 uppercase dark:text-gray-500">
                  {section.title}
                </p>
              ))}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const active = isActive(pathname, item);
                const link = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group relative flex items-center rounded-lg p-2 text-sm font-medium transition-colors duration-150",
                      collapsed && "justify-center",
                      active
                        ? "text-gray-900 dark:text-white"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-white",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={layoutId}
                        className="absolute inset-0 rounded-lg bg-gray-100 ring-1 ring-gray-200 dark:bg-gray-700/50 dark:ring-gray-600"
                        transition={{ type: "spring", stiffness: 500, damping: 40 }}
                      />
                    )}
                    <item.icon
                      className={cn(
                        "relative size-5 shrink-0 transition-colors",
                        !collapsed && "mr-3",
                        active
                          ? "text-gray-900 dark:text-white"
                          : "text-gray-500 group-hover:text-gray-700 dark:text-gray-400 dark:group-hover:text-gray-200",
                      )}
                    />
                    {!collapsed && <span className="relative truncate">{item.title}</span>}
                  </Link>
                );
                return (
                  <li key={item.href}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger render={<div />}>{link}</TooltipTrigger>
                        <TooltipContent side="right">{item.title}</TooltipContent>
                      </Tooltip>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-2 border-t border-gray-200 px-3 py-3 dark:border-gray-700">
        {!collapsed && <p className="text-center font-mono text-[10px] text-gray-400 dark:text-gray-500">{APP_VERSION}</p>}
        {env && (
          <div
            className={cn(
              "flex h-7 items-center justify-center rounded-md border text-[11px] font-semibold tracking-wide",
              env.className,
            )}
            title={env.label}
          >
            {collapsed ? env.label[0] : env.label}
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar({ app, collapsed }: { app: AppDefinition; collapsed: boolean }) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ type: "spring", stiffness: 400, damping: 40 }}
      className="hidden shrink-0 overflow-hidden border-r border-gray-200 bg-white lg:block dark:border-gray-700 dark:bg-gray-800"
    >
      <SidebarContent app={app} collapsed={collapsed} />
    </motion.aside>
  );
}
