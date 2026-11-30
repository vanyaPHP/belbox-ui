"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AdditionalCharge, CalculationType, DeliveryType, PackageTariff, Paginated, Tariff } from "@/lib/types";

type QueryValue = string | number | boolean | null | undefined;

interface CommonFilters {
  page: number;
  /** "1" business, "0" individuals, "" both. Sent as a string because `false` query values are dropped. */
  is_business?: "" | "0" | "1";
  /** Y-m-d: only records whose availability period contains this date. */
  active_on?: string;
}

function createPricingResource<T, F extends CommonFilters, P>(path: string) {
  const key = ["system", path] as const;

  return {
    key,
    useList(filters: F, enabled = true) {
      return useQuery({
        queryKey: [...key, "list", filters],
        queryFn: () => api<Paginated<T>>(`system/${path}`, { query: filters as unknown as Record<string, QueryValue> }),
        placeholderData: keepPreviousData,
        enabled,
      });
    },
    useSave(id?: string) {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: (payload: P) =>
          id
            ? api<T | undefined>(`system/${path}/${id}`, { method: "PUT", json: payload })
            : api<T | undefined>(`system/${path}`, { method: "POST", json: payload }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
      });
    },
    useDelete() {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: (id: string) => api(`system/${path}/${id}`, { method: "DELETE" }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
      });
    },
  };
}

export interface TariffFilters extends CommonFilters {
  delivery_type?: DeliveryType | "";
}

export type TariffPayload = Omit<Tariff, "id" | "created_at" | "updated_at">;

export const tariffs = createPricingResource<Tariff, TariffFilters, TariffPayload>("tariffs");

export interface PackageTariffFilters extends CommonFilters {
  search?: string;
}

export type PackageTariffPayload = Omit<PackageTariff, "id" | "created_at" | "updated_at">;

export const packageTariffs = createPricingResource<PackageTariff, PackageTariffFilters, PackageTariffPayload>(
  "package-tariffs",
);

export interface AdditionalChargeFilters extends CommonFilters {
  search?: string;
  delivery_type?: DeliveryType | "";
  calculation_type?: CalculationType | "";
}

export type AdditionalChargePayload = Omit<AdditionalCharge, "id" | "created_at" | "updated_at">;

export const additionalCharges = createPricingResource<AdditionalCharge, AdditionalChargeFilters, AdditionalChargePayload>(
  "additional-charges",
);
