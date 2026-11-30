"use client";

import { cn } from "@/lib/utils";

export function Segmented<T extends string | boolean>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { label: string; value: T; icon?: React.ReactNode }[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex h-10 rounded-lg border border-gray-300 bg-gray-50 p-1 dark:border-gray-600 dark:bg-gray-700/40",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-all [&_svg]:size-4",
            value === option.value
              ? "bg-white text-gray-900 shadow-sm dark:bg-gray-600 dark:text-white"
              : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
          )}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}
