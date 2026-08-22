"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function TaskCheck({
  checked,
  onToggle,
  size = 28,
  disabled,
}: {
  checked: boolean;
  onToggle: () => void;
  size?: number;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      aria-pressed={checked}
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 disabled:opacity-50",
        checked ? "border-accent bg-accent" : "border-ink-300 dark:border-ink-500 bg-transparent hover:border-accent"
      )}
      style={{ width: size, height: size }}
    >
      <AnimatePresence>
        {checked && (
          <motion.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="animate-check-pop"
          >
            <Check className="text-white" size={size * 0.6} strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
