"use client";

import { cn } from "@/lib/utils";

export function OptionCard({
  label,
  description,
  selected,
  onClick,
}: {
  label: string;
  description?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-150 active:scale-[0.98]",
        selected
          ? "border-accent bg-accent/10"
          : "border-ink-200 dark:border-ink-700 hover:border-ink-300 dark:hover:border-ink-500"
      )}
    >
      <div className="font-medium">{label}</div>
      {description && <div className="text-sm text-ink-400">{description}</div>}
    </button>
  );
}
