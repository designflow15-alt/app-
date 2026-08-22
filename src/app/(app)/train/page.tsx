import Link from "next/link";
import { requireOnboardedUser } from "@/lib/current-user";
import { currentProgramDay, dateForDay } from "@/lib/program";
import { weeklySplit, type WorkoutLocation, type WorkoutLevel } from "@/lib/workouts";
import { getOrCreateTodayWorkout } from "@/actions/workouts";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkoutLogger } from "@/components/train/workout-logger";
import { History } from "lucide-react";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function TrainPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);
  const location = (user.workoutLocation as WorkoutLocation) ?? "gym";
  const level = (user.workoutLevel as WorkoutLevel) ?? "beginner";
  const split = weeklySplit(location, level);
  const todayWorkout = await getOrCreateTodayWorkout();
  const todaySplit = split.find((d) => d.weekday === date.getDay())!;

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Train</h1>
        <Link href="/train/history" className="flex items-center gap-1.5 text-sm font-medium text-accent">
          <History size={16} /> History & PRs
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>This week — {location[0].toUpperCase() + location.slice(1)} · {level[0].toUpperCase() + level.slice(1)}</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {split.map((d) => (
            <div
              key={d.weekday}
              className={cn(
                "rounded-lg px-1 py-2 text-[11px] font-medium",
                d.weekday === date.getDay() ? "bg-accent text-white" : "bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300"
              )}
            >
              <p className="mb-1">{WEEKDAY_LABELS[d.weekday]}</p>
              <p className="leading-tight">{d.isRecovery ? "Rest" : d.label.split(" ")[0]}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Today · {todaySplit.label}</CardTitle>
        </CardHeader>
        <WorkoutLogger
          workoutId={todayWorkout.id}
          exercises={todaySplit.exercises}
          initialSets={todayWorkout.sets}
          completed={todayWorkout.completed}
          isRecovery={todaySplit.isRecovery}
        />
      </Card>
    </div>
  );
}
