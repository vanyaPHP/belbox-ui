import { z } from "zod";
import type { Role } from "@/lib/types";

export const BY_PHONE = /^(?:\+?375|80)\s*\(?(25|29|33|44)\)?\s*\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;
export const BY_IBAN = /^BY\d{2}[A-Z0-9]{4}\d{4}[A-Z0-9]{16}$/;

export const normalizeIban = (value: string) => value.replace(/\s+/g, "").toUpperCase();

export const phoneSchema = z.string().trim().regex(BY_PHONE, "Формат: +375 (29) 123-45-67");
export const ibanSchema = z
  .string()
  .transform(normalizeIban)
  .pipe(z.string().regex(BY_IBAN, "IBAN должен начинаться с BY и содержать 28 символов"));

export const roleListSchema = z.array(z.custom<Role>()).min(1, "Выберите хотя бы одну роль");
