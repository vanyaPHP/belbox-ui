import {
  Boxes,
  Building2,
  Calculator,
  ClipboardCheck,
  IdCard,
  LayoutDashboard,
  MapPin,
  Network,
  Package,
  PackageSearch,
  Receipt,
  RotateCcw,
  Scale,
  ServerCog,
  Truck,
  UserCircle,
  UserPlus,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import type { Permission, Role } from "@/lib/types";
import type { IconTone } from "@/lib/tones";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  permissions?: Permission[];
  roles?: Role[];
  exact?: boolean;
  keywords?: string[];
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export interface PrimaryAction {
  title: string;
  href: string;
  permissions: Permission[];
}

export interface AppDefinition {
  id: string;
  name: string;
  description: string;
  href: string;
  icon: LucideIcon;
  tone: IconTone;
  category: string;
  stage?: "beta" | "soon";
  roles: Role[];
  primaryAction?: PrimaryAction;
  sections: NavSection[];
}

export const HR_ROLES: Role[] = ["super_admin", "hr_head", "hr_manager"];

export const HOME_APP: AppDefinition = {
  id: "home",
  name: "Главная",
  description: "Рабочий стол",
  href: "/internal",
  icon: LayoutDashboard,
  tone: "blue",
  category: "",
  roles: [],
  sections: [
    {
      items: [
        { title: "Рабочий стол", href: "/internal", icon: LayoutDashboard, exact: true },
        { title: "Мой профиль", href: "/internal/profile", icon: UserCircle, keywords: ["профиль", "аккаунт"] },
      ],
    },
  ],
};

export const APPS: AppDefinition[] = [
  {
    id: "hr",
    name: "Персонал",
    description: "Сотрудники, найм и кадровые документы",
    href: "/internal/hr",
    icon: Users,
    tone: "blue",
    category: "Люди",
    stage: "beta",
    roles: [...HR_ROLES, "system_admin", "branch_manager", "driver"],
    primaryAction: { title: "Новый сотрудник", href: "/internal/hr/employees/new", permissions: ["write:employees"] },
    sections: [
      {
        title: "Обзор",
        items: [
          { title: "Сводка", href: "/internal/hr", icon: LayoutDashboard, exact: true },
          { title: "Моя карточка", href: "/internal/hr/me", icon: IdCard, keywords: ["профиль", "документы"] },
        ],
      },
      {
        title: "Кадры",
        items: [
          {
            title: "Сотрудники",
            href: "/internal/hr/employees",
            icon: Users,
            permissions: ["read:employees"],
            roles: HR_ROLES,
            keywords: ["персонал", "штат"],
          },
          {
            title: "Моя команда",
            href: "/internal/hr/employees",
            icon: Network,
            permissions: ["read:employees"],
            keywords: ["подчинённые", "сотрудники"],
          },
          {
            title: "Заявки на найм",
            href: "/internal/hr/hiring-requests",
            icon: UserPlus,
            permissions: ["read:hirings"],
            keywords: ["найм", "кандидаты"],
          },
        ],
      },
    ],
  },
  {
    id: "system",
    name: "Система",
    description: "Справочники сети, автопарк и тарифы",
    href: "/internal/system",
    icon: ServerCog,
    tone: "purple",
    category: "Администрирование",
    stage: "beta",
    roles: ["super_admin", "system_admin"],
    sections: [
      {
        title: "Обзор",
        items: [{ title: "Сводка", href: "/internal/system", icon: LayoutDashboard, exact: true }],
      },
      {
        title: "Справочники",
        items: [
          {
            title: "Локации",
            href: "/internal/system/locations",
            icon: MapPin,
            permissions: ["read:locations"],
            keywords: ["отделения", "склады", "пвз"],
          },
          {
            title: "Транспорт",
            href: "/internal/system/vehicles",
            icon: Truck,
            permissions: ["read:vehicles"],
            keywords: ["автопарк", "машины"],
          },
        ],
      },
      {
        title: "Ценообразование",
        items: [
          {
            title: "Тарифы",
            href: "/internal/system/tariffs",
            icon: Scale,
            permissions: ["read:tariffs"],
            keywords: ["цены", "вес", "стоимость пересылки"],
          },
          {
            title: "Доп. услуги",
            href: "/internal/system/additional-charges",
            icon: Receipt,
            permissions: ["read:additional-charges"],
            keywords: ["надбавки", "хрупкое", "объявленная ценность", "наложенный платёж"],
          },
          {
            title: "Упаковка",
            href: "/internal/system/package-tariffs",
            icon: Package,
            permissions: ["read:package-tariffs"],
            keywords: ["коробки", "пакеты", "конверты"],
          },
        ],
      },
    ],
  },
];

export const UPCOMING_APPS: Pick<AppDefinition, "id" | "name" | "icon" | "tone" | "category">[] = [
  { id: "parcels", name: "Отправления", icon: PackageSearch, tone: "green", category: "Логистика" },
  { id: "wms", name: "Склад и сортировка", icon: Warehouse, tone: "orange", category: "Логистика" },
  { id: "fleet", name: "Автопарк и курьеры", icon: Boxes, tone: "cyan", category: "Логистика" },
  { id: "branches", name: "Отделения", icon: Building2, tone: "pink", category: "Сеть" },
  { id: "billing", name: "Тарифы и расчёты", icon: Calculator, tone: "green", category: "Финансы" },
  { id: "returns", name: "Возвраты и претензии", icon: RotateCcw, tone: "orange", category: "Сеть" },
  { id: "tracking", name: "Трекинг", icon: ClipboardCheck, tone: "cyan", category: "Сеть" },
];

export function appForPath(pathname: string): AppDefinition {
  return APPS.find((app) => pathname === app.href || pathname.startsWith(`${app.href}/`)) ?? HOME_APP;
}

// Items sharing an href are alternatives (e.g. "Сотрудники" for HR, "Моя команда" for others): the first visible wins.
export function visibleNavItems(
  items: NavItem[],
  can: (...permissions: Permission[]) => boolean,
  hasRole: (...roles: Role[]) => boolean,
): NavItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.href)) return false;
    if (item.permissions && !can(...item.permissions)) return false;
    if (item.roles && !hasRole(...item.roles)) return false;
    seen.add(item.href);
    return true;
  });
}
