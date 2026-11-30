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
  | "write:vehicles"
  | "read:tariffs"
  | "write:tariffs"
  | "read:additional-charges"
  | "write:additional-charges"
  | "read:package-tariffs"
  | "write:package-tariffs";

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

export type DeliveryType = "point_point" | "point_door";

export type CalculationType =
  | "percentage_from_base_tariff"
  | "percentage_from_full_tariff"
  | "percentage_from_declared_value"
  | "percentage_from_cash_on_delivery_value"
  | "fixed";

interface PricingPeriod {
  id: string;
  is_business: boolean;
  /** Y-m-d */
  available_from: string;
  /** Y-m-d */
  available_to: string;
  created_at: string;
  updated_at: string;
}

export interface Tariff extends PricingPeriod {
  min_weight_grams: number;
  max_weight_grams: number;
  price_cops: number;
  delivery_type: DeliveryType;
}

export interface PackageTariff extends PricingPeriod {
  name: string;
  subtitle: string;
  price_cops: number;
}

export interface AdditionalCharge extends PricingPeriod {
  name: string;
  calculation_type: CalculationType;
  delivery_type: DeliveryType | null;
  /** Tenths of a percent: 15 = 1.5 %. */
  percentage_value: number | null;
  price_cops: number | null;
}
