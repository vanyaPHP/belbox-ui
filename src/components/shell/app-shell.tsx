"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/brand/logo";
import { Navbar } from "@/components/shell/navbar";
import { Sidebar, SidebarContent } from "@/components/shell/sidebar";
import { appForPath } from "@/config/apps";

const COLLAPSED_KEY = "belbox:sidebar-collapsed";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const app = appForPath(pathname);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore persisted preference after hydration
    setCollapsed(localStorage.getItem(COLLAPSED_KEY) === "1");
  }, []);

  const toggleSidebar = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setCollapsed((value) => {
        localStorage.setItem(COLLAPSED_KEY, value ? "0" : "1");
        return !value;
      });
    } else {
      setMobileOpen(true);
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar app={app} sidebarOpen={!collapsed} onToggleSidebar={toggleSidebar} />
      <div className="flex min-h-0 flex-1">
        <Sidebar app={app} collapsed={collapsed} />
        <main className="scrollbar-thin relative min-w-0 flex-1 overflow-y-auto bg-gray-50/50 dark:bg-gray-900">
          {children}
        </main>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 gap-0 bg-white p-0 dark:bg-gray-800">
          <SheetTitle className="flex h-16 items-center border-b border-gray-200 px-4 dark:border-gray-700">
            <Logo size="sm" />
          </SheetTitle>
          <SidebarContent app={app} onNavigate={() => setMobileOpen(false)} layoutId="sidebar-active-mobile" />
        </SheetContent>
      </Sheet>
    </div>
  );
}
