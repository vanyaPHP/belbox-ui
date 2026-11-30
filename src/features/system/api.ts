"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Location, LocationStatus, LocationType, Paginated, Vehicle, VehicleStatus } from "@/lib/types";

export const systemKeys = {
  vehicles: ["system", "vehicles"] as const,
  vehicleList: (params: object) => ["system", "vehicles", "list", params] as const,
  vehicle: (id: string) => ["system", "vehicles", "detail", id] as const,
  locations: ["system", "locations"] as const,
  locationList: (params: object) => ["system", "locations", "list", params] as const,
  location: (id: string) => ["system", "locations", "detail", id] as const,
};

export interface VehicleFilters {
  page: number;
  plate_number?: string;
  status?: VehicleStatus | "";
}

export function useVehicles(filters: VehicleFilters, enabled = true) {
  return useQuery({
    queryKey: systemKeys.vehicleList(filters),
    queryFn: () =>
      api<Paginated<Vehicle>>("system/vehicles", {
        query: { ...filters, plate_number: filters.plate_number?.trim() },
      }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useVehicle(id: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: systemKeys.vehicle(id ?? ""),
    queryFn: () => api<Vehicle>(`system/vehicles/${id}`),
    enabled: !!id && enabled,
  });
}

export interface VehiclePayload {
  make?: string;
  model?: string;
  plate_number?: string;
  status?: VehicleStatus;
}

export function useSaveVehicle(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VehiclePayload) =>
      id
        ? api<Vehicle | undefined>(`system/vehicles/${id}`, { method: "PUT", json: payload })
        : api<Vehicle | undefined>("system/vehicles", { method: "POST", json: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: systemKeys.vehicles }),
  });
}

export function useDeleteVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`system/vehicles/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: systemKeys.vehicles }),
  });
}

export interface LocationFilters {
  page: number;
  number?: string;
  status?: LocationStatus | "";
  type?: LocationType | "";
}

export function useLocations(filters: LocationFilters, enabled = true) {
  return useQuery({
    queryKey: systemKeys.locationList(filters),
    queryFn: () => api<Paginated<Location>>("system/locations", { query: { ...filters, number: filters.number?.trim() } }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useLocation(id: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: systemKeys.location(id ?? ""),
    queryFn: () => api<Location>(`system/locations/${id}`),
    enabled: !!id && enabled,
  });
}

export interface LocationPayload {
  type?: LocationType;
  status?: LocationStatus;
  number?: number;
  city?: string;
  street?: string;
  house_number?: number;
  housing_number?: number | null;
}

export function useSaveLocation(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LocationPayload) =>
      id
        ? api<Location | undefined>(`system/locations/${id}`, { method: "PUT", json: payload })
        : api<Location | undefined>("system/locations", { method: "POST", json: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: systemKeys.locations }),
  });
}

export function useDeleteLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`system/locations/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: systemKeys.locations }),
  });
}

export function formatAddress(location: Pick<Location, "city" | "street" | "house_number" | "housing_number">) {
  const housing = location.housing_number ? `, корп. ${location.housing_number}` : "";
  return `${location.city}, ${location.street}, д. ${location.house_number}${housing}`;
}
