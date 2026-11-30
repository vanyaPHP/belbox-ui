import type { Tone } from "@/lib/labels";
import { BADGE_TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";

export function StatusBadge({ tone, label, className }: { tone: Tone; label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        BADGE_TONES[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}

export function StageBadge({ stage }: { stage: "beta" | "soon" }) {
  return (
    <span
      className={cn(
        "rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wide uppercase",
        stage === "beta"
          ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
          : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
      )}
    >
      {stage === "beta" ? "Бета" : "Скоро"}
    </span>
  );
}
