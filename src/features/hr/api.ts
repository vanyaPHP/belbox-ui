"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  DocumentType,
  Employee,
  EmployeeDocument,
  EmployeeMetadata,
  EmployeeTreeNode,
  Paginated,
  Role,
} from "@/lib/types";

export const hrKeys = {
  employees: ["hr", "employees"] as const,
  employeeList: (params: object) => ["hr", "employees", "list", params] as const,
  employee: (id: string) => ["hr", "employees", "detail", id] as const,
  subordinates: (id: string) => ["hr", "employees", "subordinates", id] as const,
  hiringRequests: (page: number) => ["hr", "hiring-requests", page] as const,
};

export function useEmployees(params: { page: number; search: string; showAll?: boolean }, enabled = true) {
  return useQuery({
    queryKey: hrKeys.employeeList(params),
    queryFn: () =>
      api<Paginated<Employee>>("hr/employees", {
        query: { page: params.page, search: params.search.trim(), show_all: params.showAll },
      }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useEmployee(id: string) {
  return useQuery({
    queryKey: hrKeys.employee(id),
    queryFn: () => api<Employee>(`hr/employees/${id}`),
  });
}

export function useSubordinates(id: string) {
  return useQuery({
    queryKey: hrKeys.subordinates(id),
    queryFn: () => api<{ data: EmployeeTreeNode[] }>(`hr/employees/${id}/subordinates`),
    select: (response) => response.data,
    retry: false,
  });
}

export function useHiringRequests(page: number, enabled = true) {
  return useQuery({
    queryKey: hrKeys.hiringRequests(page),
    queryFn: () => api<Paginated<Employee>>("hr/hiring-requests", { query: { page } }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export interface CreateEmployeePayload {
  full_name: string;
  email: string;
  password: string;
  roles: Role[];
  start_date: string;
  phone_number: string;
  personal_email: string;
  birth_date: string;
  address: string;
  iban: string;
}

export type UpdateEmployeePayload = Partial<
  Pick<CreateEmployeePayload, "full_name" | "roles" | "phone_number" | "personal_email" | "address" | "iban">
> & { head_id?: string; metadata?: EmployeeMetadata };

export function useCreateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEmployeePayload) => api<Employee>("hr/employees", { method: "POST", json: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["hr"] }),
  });
}

export function useUpdateEmployee(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateEmployeePayload) => api(`hr/employees/${id}`, { method: "PUT", json: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: hrKeys.employees }),
  });
}

export function useFireEmployee(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api(`hr/employees/${id}`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: hrKeys.employees }),
  });
}

export function useHiringDecision() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: "approve" | "reject" }) =>
      api(`hr/hiring-requests/${id}/${decision}`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["hr"] }),
  });
}

export function useUploadDocument(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ type, file }: { type: DocumentType; file: File }) => {
      const body = new FormData();
      body.set("document_type", type);
      body.set("file", file);
      return api<EmployeeDocument>(`hr/employees/${employeeId}/documents`, { method: "POST", body });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: hrKeys.employee(employeeId) }),
  });
}

export function useDeleteDocument(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (documentId: string) => api(`hr/employees/${employeeId}/documents/${documentId}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: hrKeys.employee(employeeId) }),
  });
}
