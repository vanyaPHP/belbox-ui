"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { LogOut, Moon, PanelLeftClose, PanelLeftOpen, Sun, UserCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { IconButton } from "@/components/common/icon-button";
import { RoleBadges } from "@/components/common/role-badges";
import { useLogout, useSession } from "@/components/session/session-provider";
import { AppSwitcher } from "@/components/shell/app-switcher";
import { CommandSearch } from "@/components/shell/command-search";
import type { AppDefinition } from "@/config/apps";
import { initials } from "@/lib/format";

interface NavbarProps {
  app: AppDefinition;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Navbar({ app, sidebarOpen, onToggleSidebar }: NavbarProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const { user } = useSession();
  const logout = useLogout();
  const router = useRouter();

  return (
    <header className="z-30 flex h-16 w-full shrink-0 items-center justify-between gap-3 border-b border-gray-200 bg-white px-3 sm:px-4 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex min-w-0 items-center gap-2">
        <IconButton label={sidebarOpen ? "Скрыть меню" : "Показать меню"} onClick={onToggleSidebar}>
          {sidebarOpen ? <PanelLeftClose /> : <PanelLeftOpen />}
        </IconButton>
        <Link href="/internal" className="ml-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          <Logo size="sm" />
        </Link>
        <span className="mx-1 hidden text-lg font-light text-gray-300 sm:block dark:text-gray-600">/</span>
        <AppSwitcher current={app} />
      </div>

      <CommandSearch />

      <div className="flex items-center gap-1.5">
        <IconButton
          label="Сменить тему"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Sun className="hidden dark:block" />
          <Moon className="dark:hidden" />
        </IconButton>

        <span className="mx-1 hidden h-6 w-px bg-gray-200 sm:block dark:bg-gray-700" />

        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Меню пользователя"
            className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-gray-200 to-gray-300 text-xs font-bold text-gray-700 shadow-sm ring-2 ring-transparent transition outline-none hover:ring-blue-500/40 focus-visible:ring-blue-500 dark:from-gray-600 dark:to-gray-700 dark:text-gray-100"
          >
            {initials(user.full_name)}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className="w-72 p-1.5">
            <div className="flex items-start gap-3 px-2 py-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
                {initials(user.full_name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{user.full_name}</p>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                <RoleBadges roles={user.roles} className="mt-2" />
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => router.push("/internal/profile")} className="py-1.5">
                <UserCircle /> Мой профиль
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={logout} className="py-1.5">
                <LogOut /> Выйти
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
