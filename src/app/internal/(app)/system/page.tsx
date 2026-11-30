"use client";

import Link from "next/link";
import { ArrowRight, Building, MapPin, Package, Receipt, Scale, Truck, Warehouse, Wrench } from "lucide-react";
import { Panel } from "@/components/common/detail";
import { MetricCard } from "@/components/common/metric-card";
import { Page } from "@/components/common/page";
import { StatusBadge } from "@/components/common/status-badge";
import { useSession } from "@/components/session/session-provider";
import { formatAddress, useLocations, useVehicles } from "@/features/system/api";
import { additionalCharges, packageTariffs, tariffs } from "@/features/system/pricing-api";
import { todayIso } from "@/lib/format";
import { LOCATION_STATUS, VEHICLE_STATUS } from "@/lib/labels";
import type { LocationStatus, Paginated } from "@/lib/types";

function countLabel(page: Paginated<unknown> | undefined) {
  return page ? page.meta.total : "—";
}

export default function SystemOverviewPage() {
  const { can } = useSession();
  const readVehicles = can("read:vehicles");
  const readLocations = can("read:locations");

  const vehicles = useVehicles({ page: 1 }, readVehicles);
  const maintenance = useVehicles({ page: 1, status: "maintenance" }, readVehicles);
  const postalPoints = useLocations({ page: 1, type: "postal_point" }, readLocations);
  const warehouses = useLocations({ page: 1, type: "warehouse" }, readLocations);

  const recentLocations = [...(postalPoints.data?.data ?? []), ...(warehouses.data?.data ?? [])]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5);

  const today = todayIso();
  const activeTariffs = tariffs.useList({ page: 1, active_on: today }, can("read:tariffs"));
  const activeCharges = additionalCharges.useList({ page: 1, active_on: today }, can("read:additional-charges"));
  const activePackages = packageTariffs.useList({ page: 1, active_on: today }, can("read:package-tariffs"));

  return (
    <Page
      breadcrumbs={[{ label: "Система", href: "/internal/system" }, { label: "Сводка" }]}
      title="Сводка"
      description="Справочники сети, автопарка и тарифов"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {readLocations && (
          <>
            <MetricCard index={0} label="Пункты выдачи" value={countLabel(postalPoints.data)} hint="Отделения сети" icon={Building} tone="purple" href="/internal/system/locations" loading={postalPoints.isLoading} />
            <MetricCard index={1} label="Склады" value={countLabel(warehouses.data)} hint="Сортировочные центры" icon={Warehouse} tone="cyan" href="/internal/system/locations" loading={warehouses.isLoading} />
          </>
        )}
        {readVehicles && (
          <>
            <MetricCard index={2} label="Транспорт" value={countLabel(vehicles.data)} hint="Всего в автопарке" icon={Truck} tone="green" href="/internal/system/vehicles" loading={vehicles.isLoading} />
            <MetricCard index={3} label="На обслуживании" value={countLabel(maintenance.data)} hint="Временно недоступны" icon={Wrench} tone="orange" href="/internal/system/vehicles" loading={maintenance.isLoading} />
          </>
        )}
        {can("read:tariffs") && (
          <MetricCard index={4} label="Действующие тарифы" value={countLabel(activeTariffs.data)} hint="Весовые ставки на сегодня" icon={Scale} tone="blue" href="/internal/system/tariffs" loading={activeTariffs.isLoading} />
        )}
        {can("read:additional-charges") && (
          <MetricCard index={5} label="Доп. услуги" value={countLabel(activeCharges.data)} hint="Действуют сегодня" icon={Receipt} tone="pink" href="/internal/system/additional-charges" loading={activeCharges.isLoading} />
        )}
        {can("read:package-tariffs") && (
          <MetricCard index={6} label="Упаковка" value={countLabel(activePackages.data)} hint="Позиции в продаже" icon={Package} tone="orange" href="/internal/system/package-tariffs" loading={activePackages.isLoading} />
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {readLocations && (
          <Panel
            title="Новые локации"
            icon={<MapPin />}
            bodyClassName="p-3"
            actions={
              <Link href="/internal/system/locations" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
                Все локации
              </Link>
            }
          >
            {recentLocations.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                {postalPoints.isLoading ? "Загрузка…" : "Локаций пока нет"}
              </p>
            ) : (
              recentLocations.map((l) => (
                <Link
                  key={l.id}
                  href={`/internal/system/locations/${l.id}`}
                  className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                    {l.type === "warehouse" ? <Warehouse className="size-4" /> : <Building className="size-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">№ {l.number}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">{formatAddress(l)}</p>
                  </div>
                  <StatusBadge {...(LOCATION_STATUS[l.status.trim() as LocationStatus] ?? { label: l.status, tone: "gray" })} />
                  <ArrowRight className="size-4 text-gray-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-gray-600" />
                </Link>
              ))
            )}
          </Panel>
        )}

        {readVehicles && (
          <Panel
            title="Автопарк"
            icon={<Truck />}
            bodyClassName="p-3"
            actions={
              <Link href="/internal/system/vehicles" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
                Весь транспорт
              </Link>
            }
          >
            {!vehicles.data?.data.length ? (
              <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                {vehicles.isLoading ? "Загрузка…" : "Транспорт ещё не добавлен"}
              </p>
            ) : (
              vehicles.data.data.slice(0, 5).map((v) => (
                <Link
                  key={v.id}
                  href={`/internal/system/vehicles/${v.id}`}
                  className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <Truck className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">{v.plate_number}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                      {v.make} {v.model}
                    </p>
                  </div>
                  <StatusBadge {...(VEHICLE_STATUS[v.status] ?? { label: v.status, tone: "gray" })} />
                  <ArrowRight className="size-4 text-gray-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-gray-600" />
                </Link>
              ))
            )}
          </Panel>
        )}
      </div>
    </Page>
  );
}
