export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

export type Role =
  | "super_admin"
  | "system_admin"
  | "hr_head"
  | "hr_manager"
  | "branch_manager"
  | "driver"
  | "business_customer"
  | "customer";

export type Permission =
  | "read:employees"
  | "write:employees"
  | "read:hirings"
  | "approve:hirings"
  | "reject:hirings"
  | "read:locations"
  | "write:locations"
  | "read:vehicles"
  | "write:vehicles";

export interface CurrentUser {
  id: string;
  employee_id: string | null;
  full_name: string;
  email: string;
  roles: Role[];
  permissions: Permission[];
}

export type EmployeeStatus = "pending" | "rejected" | "hired" | "active" | "fired";

export type DocumentType =
  | "passport"
  | "diploma"
  | "labour_book"
  | "driving_licence"
  | "military_certificate";

export interface EmployeeDocument {
  id: string;
  document_type: DocumentType;
  path: string;
}

export interface EmployeeRef {
  id: string | null;
  full_name: string | null;
}

export interface EmployeeMetadata {
  location_id?: string | null;
  vehicle_id?: string | null;
}

export interface Employee {
  id: string;
  user: { id: string; full_name: string; email: string; roles: Role[] | null } | null;
  head: EmployeeRef | null;
  manager: EmployeeRef | null;
  status: EmployeeStatus;
  start_date: string;
  phone_number: string | null;
  personal_email: string | null;
  birth_date: string;
  address: string;
  iban: string | null;
  // PHP serializes an empty array as [] instead of {}.
  metadata: EmployeeMetadata | [];
  end_date: string | null;
  documents: EmployeeDocument[] | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface EmployeeTreeNode {
  id: string;
  full_name: string;
  email: string;
  roles: Role[];
  status: EmployeeStatus;
  start_date: string;
  subordinates_count: number;
}

export type VehicleStatus = "draft" | "active" | "maintenance" | "inactive";

export interface Vehicle {
  id: string;
  status: VehicleStatus;
  make: string;
  model: string;
  plate_number: string;
  created_at: string;
  updated_at: string;
}

export type LocationStatus = "draft" | "active" | "temporary_closed" | "closed";
export type LocationType = "postal_point" | "warehouse";

export interface Location {
  id: string;
  status: LocationStatus;
  type: LocationType;
  number: number;
  city: string;
  street: string;
  house_number: number;
  housing_number: number | null;
  created_at: string;
  updated_at: string;
}
