"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { APPS, HOME_APP, visibleNavItems } from "@/config/apps";
import { useSession } from "@/components/session/session-provider";
import { ICON_TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";

export function CommandSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { can, hasRole, canAccessApp } = useSession();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const groups = useMemo(
    () =>
      [HOME_APP, ...APPS.filter(canAccessApp)].map((app) => ({
        app,
        items: visibleNavItems(app.sections.flatMap((s) => s.items), can, hasRole),
      })),
    [can, hasRole, canAccessApp],
  );

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 w-56 items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-400 transition-colors hover:border-gray-300 md:flex lg:w-72 dark:border-gray-700 dark:bg-gray-900/40 dark:text-gray-500 dark:hover:border-gray-600"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Поиск…</span>
        <kbd className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono text-[10px] text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
          Ctrl K
        </kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Поиск"
        description="Быстрый переход к разделам"
        className="sm:max-w-lg"
      >
        <Command>
          <CommandInput placeholder="Куда перейти?" />
          <CommandList>
            <CommandEmpty>Ничего не найдено.</CommandEmpty>
            {groups.map(({ app, items }) => (
              <CommandGroup key={app.id} heading={app.name}>
                {items.map((item) => (
                  <CommandItem
                    key={item.href}
                    value={`${app.name} ${item.title} ${item.keywords?.join(" ") ?? ""}`}
                    onSelect={() => go(item.href)}
                    className="group gap-3"
                  >
                    <span className={cn("flex size-7 items-center justify-center rounded-md", ICON_TONES[app.tone])}>
                      <item.icon className="size-4" />
                    </span>
                    <span className="flex-1">{item.title}</span>
                    <ArrowRight className="size-3.5 opacity-0 transition-opacity group-data-[selected=true]:opacity-60" />
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
