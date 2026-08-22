import { cn } from "@/lib/utils";

export function StreakBadge({ days, className }: { days: number; className?: string }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1.5 text-sm font-semibold text-accent-600 dark:text-accent-300",
        className
      )}
    >
      <span>🔥</span>
      <span>{days} day{days === 1 ? "" : "s"}</span>
    </div>
  );
}
