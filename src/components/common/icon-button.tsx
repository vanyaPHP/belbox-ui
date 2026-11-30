"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const IconButton = forwardRef<
  HTMLButtonElement,
  React.ComponentProps<"button"> & { active?: boolean; label: string }
>(function IconButton({ className, active, label, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 [&_svg]:size-4",
        active
          ? "border-green-200 bg-green-50 text-green-600 dark:border-green-500/40 dark:bg-green-500/10 dark:text-green-400"
          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:bg-gray-700/70 dark:hover:text-gray-200",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
