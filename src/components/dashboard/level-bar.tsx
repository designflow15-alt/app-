import { xpToNextLevel } from "@/lib/xp";
import { ProgressBar } from "@/components/ui/progress-ring";

export function LevelBar({ xp }: { xp: number }) {
  const { current, next, progress } = xpToNextLevel(xp);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-semibold">
          Level {current.level} · {current.name}
        </span>
        <span className="text-xs text-ink-400">
          {xp} XP{next ? ` · ${next.minXp - xp} to ${next.name}` : " · Max level"}
        </span>
      </div>
      <ProgressBar percent={progress * 100} />
    </div>
  );
}
