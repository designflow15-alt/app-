import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function Topbar({ day, streak, name }: { day: number; streak: number; name: string }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-100 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-ink-700 dark:bg-ink-950/80 md:px-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Day {day} / 90</p>
        <p className="text-sm font-semibold">Welcome back, {name?.split(" ")[0] || "there"}</p>
      </div>
      <div className="flex items-center gap-3">
        {streak > 0 && (
          <span className="hidden items-center gap-1 rounded-full bg-accent/10 px-3 py-1.5 text-sm font-semibold text-accent-600 dark:text-accent-300 sm:flex">
            🔥 {streak}
          </span>
        )}
        <ThemeToggle />
        <Link
          href="/settings"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-sm font-semibold dark:bg-ink-800"
        >
          {name?.[0]?.toUpperCase() ?? "?"}
        </Link>
      </div>
    </header>
  );
}
