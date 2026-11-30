import { format, formatDistanceToNow, parseISO } from "date-fns";
import { ru } from "date-fns/locale";

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

function toDate(value: string) {
  return value.length === 10 ? parseISO(value) : new Date(value);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  return format(toDate(value), "d MMM yyyy", { locale: ru });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  return format(toDate(value), "d MMM yyyy, HH:mm", { locale: ru });
}

export function formatRelative(value: string | null | undefined): string {
  if (!value) return "—";
  return formatDistanceToNow(toDate(value), { locale: ru, addSuffix: true });
}

export function formatPhone(value: string | null | undefined): string {
  if (!value) return "—";
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("80") && digits.length === 11) digits = `375${digits.slice(2)}`;
  const m = /^375(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(digits);
  return m ? `+375 (${m[1]}) ${m[2]}-${m[3]}-${m[4]}` : value;
}

export function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 5) return "Доброй ночи";
  if (hour < 12) return "Доброе утро";
  if (hour < 18) return "Добрый день";
  return "Добрый вечер";
}

export function maskIban(value: string | null | undefined): string {
  if (!value) return "—";
  const compact = value.replace(/\s/g, "");
  return compact.length <= 8 ? compact : `${compact.slice(0, 4)} •••• •••• ${compact.slice(-4)}`;
}
