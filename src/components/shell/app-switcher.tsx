"use client";

import { useRouter } from "next/navigation";
import { Check, ChevronDown, LayoutGrid } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { APPS, HOME_APP, type AppDefinition } from "@/config/apps";
import { useSession } from "@/components/session/session-provider";
import { ICON_TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";

function AppIcon({ app, className }: { app: AppDefinition; className?: string }) {
  return (
    <span className={cn("flex size-7 items-center justify-center rounded-md", ICON_TONES[app.tone], className)}>
      <app.icon className="size-4" />
    </span>
  );
}

export function AppSwitcher({ current }: { current: AppDefinition }) {
  const router = useRouter();
  const { canAccessApp } = useSession();
  const apps = APPS.filter(canAccessApp);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-sm font-semibold text-gray-900 transition-colors outline-none hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-white dark:hover:bg-gray-700/60">
        <AppIcon app={current} />
        <span className="hidden sm:inline">{current.name}</span>
        <ChevronDown className="size-3.5 text-gray-400" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 p-1.5" sideOffset={8}>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => router.push(HOME_APP.href)} className="gap-3 py-1.5">
            <span className="flex size-7 items-center justify-center rounded-md bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
              <LayoutGrid className="size-4" />
            </span>
            <span className="flex-1 font-medium">Все приложения</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[11px] font-semibold tracking-wider uppercase">Приложения</DropdownMenuLabel>
          {apps.map((app) => (
            <DropdownMenuItem key={app.id} onClick={() => router.push(app.href)} className="gap-3 py-1.5">
              <AppIcon app={app} />
              <span className="flex flex-1 flex-col">
                <span className="font-medium">{app.name}</span>
                <span className="line-clamp-1 text-xs text-gray-500 dark:text-gray-400">{app.description}</span>
              </span>
              {app.id === current.id && <Check className="text-blue-500" />}
            </DropdownMenuItem>
          ))}
          {apps.length === 0 && (
            <p className="px-2 py-3 text-xs text-gray-500 dark:text-gray-400">Нет доступных приложений.</p>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
