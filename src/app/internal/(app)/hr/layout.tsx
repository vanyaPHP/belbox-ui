import type { Metadata } from "next";
import { AppGuard } from "@/components/common/guards";

export const metadata: Metadata = { title: { default: "Персонал", template: "%s · Персонал · Белбокс" } };

export default function HrLayout({ children }: { children: React.ReactNode }) {
  return <AppGuard appId="hr">{children}</AppGuard>;
}
