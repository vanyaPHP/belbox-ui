"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-10 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-900 transition-colors outline-none placeholder:text-gray-400 hover:border-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-500 aria-invalid:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700/40 dark:text-white dark:placeholder:text-gray-500 dark:hover:border-gray-500 dark:[color-scheme:dark]";

export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="flex items-center gap-1 text-sm font-medium text-gray-900 dark:text-gray-300">
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : (
        hint && <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      )}
    </div>
  );
}

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

export function SelectField<T extends string>({
  value,
  onChange,
  options,
  emptyLabel,
  className,
  id,
  invalid,
  disabled,
}: {
  value: T | "";
  onChange: (value: T | "") => void;
  options: Option<T>[];
  emptyLabel?: string;
  className?: string;
  id?: string;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const items: Option[] = [...(emptyLabel ? [{ value: "", label: emptyLabel }] : []), ...options];
  return (
    <Select
      items={items}
      value={value as string}
      disabled={disabled}
      onValueChange={(next) => onChange((next ?? "") as T | "")}
    >
      <SelectTrigger
        id={id}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-10! w-full border-gray-300 bg-gray-50 px-3 hover:border-gray-400 dark:border-gray-600 dark:bg-gray-700/40 dark:hover:border-gray-500",
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} className="py-1.5">
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
