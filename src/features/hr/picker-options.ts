"use client";

import { useEmployees } from "@/features/hr/api";
import { formatAddress, useLocations, useVehicles } from "@/features/system/api";
import { LOCATION_TYPE } from "@/lib/labels";
import type { PickerOption } from "@/components/common/async-picker";

export function useEmployeeOptions(search: string) {
  const query = useEmployees({ page: 1, search, showAll: true });
  const options: PickerOption[] = (query.data?.data ?? []).map((e) => ({
    value: e.id,
    label: e.user?.full_name ?? "—",
    description: e.user?.email,
  }));
  return { options, loading: query.isLoading };
}

export function useLocationOptions(search: string) {
  const query = useLocations({ page: 1, number: search });
  const options: PickerOption[] = (query.data?.data ?? []).map((l) => ({
    value: l.id,
    label: `№ ${l.number} · ${LOCATION_TYPE[l.type]?.label ?? l.type}`,
    description: formatAddress(l),
  }));
  return { options, loading: query.isLoading };
}

export function useVehicleOptions(search: string) {
  const query = useVehicles({ page: 1, plate_number: search });
  const options: PickerOption[] = (query.data?.data ?? []).map((v) => ({
    value: v.id,
    label: v.plate_number,
    description: `${v.make} ${v.model}`,
  }));
  return { options, loading: query.isLoading };
}
