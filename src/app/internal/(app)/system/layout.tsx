import type { Metadata } from "next";
import { AppGuard } from "@/components/common/guards";

export const metadata: Metadata = { title: { default: "Система", template: "%s · Система · Белбокс" } };

export default function SystemLayout({ children }: { children: React.ReactNode }) {
  return <AppGuard appId="system">{children}</AppGuard>;
}
