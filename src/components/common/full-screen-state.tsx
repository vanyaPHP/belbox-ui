"use client";

import { motion } from "motion/react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";

interface FullScreenStateProps {
  variant: "loading" | "error";
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

export function FullScreenState({ variant, title, description, action }: FullScreenStateProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50/50 px-4 dark:bg-gray-900">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
        <Logo size="lg" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
        className="flex flex-col items-center gap-3 text-center"
      >
        {variant === "loading" ? (
          <Loader2 className="size-5 animate-spin text-blue-500" />
        ) : (
          <div className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
            <AlertTriangle className="size-5" />
          </div>
        )}
        <p className="text-sm font-medium text-gray-900 dark:text-white">{title}</p>
        {description && <p className="max-w-sm text-xs text-gray-500 dark:text-gray-400">{description}</p>}
        {action && (
          <Button variant="outline" size="lg" onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </motion.div>
    </div>
  );
}
