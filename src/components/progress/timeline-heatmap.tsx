import { cn } from "@/lib/utils";
import { PROGRAM_LENGTH } from "@/lib/program";

export function TimelineHeatmap({ scores, currentDay }: { scores: Map<number, number>; currentDay: number }) {
  const days = Array.from({ length: PROGRAM_LENGTH }, (_, i) => i + 1);

  function colorFor(day: number) {
    if (day > currentDay) return "bg-ink-100 dark:bg-ink-800";
    const score = scores.get(day);
    if (score === undefined) return "bg-ink-200 dark:bg-ink-700";
    if (score >= 5) return "bg-accent";
    if (score === 4) return "bg-accent/70";
    if (score === 3) return "bg-accent/40";
    if (score >= 1) return "bg-accent/20";
    return "bg-ink-300 dark:bg-ink-600";
  }

  return (
    <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))]">
      {days.map((day) => (
        <div
          key={day}
          title={`Day ${day}${scores.has(day) ? ` · score ${scores.get(day)}/5` : ""}`}
          className={cn("aspect-square rounded-[3px]", colorFor(day), day === currentDay && "ring-2 ring-accent ring-offset-1 ring-offset-white dark:ring-offset-ink-900")}
        />
      ))}
    </div>
  );
}
