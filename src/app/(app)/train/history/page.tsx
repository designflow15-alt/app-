import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { SimpleBarChart } from "@/components/charts/simple-bar-chart";
import { Trophy } from "lucide-react";

export default async function TrainHistoryPage() {
  const user = await requireOnboardedUser();
  const workouts = await prisma.workout.findMany({
    where: { userId: user.id },
    include: { sets: true },
    orderBy: { day: "desc" },
    take: 30,
  });

  const prSets = await prisma.workoutSet.findMany({
    where: { workout: { userId: user.id }, isPR: true },
    include: { workout: true },
    orderBy: { workout: { day: "desc" } },
    take: 10,
  });

  // group completed workouts per week (weeks since day 1)
  const weekMap = new Map<number, number>();
  for (const w of workouts) {
    if (!w.completed) continue;
    const week = Math.ceil(w.day / 7);
    weekMap.set(week, (weekMap.get(week) ?? 0) + 1);
  }
  const chartData = Array.from(weekMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([week, count]) => ({ week: `Wk ${week}`, count }));

  const completedCount = workouts.filter((w) => w.completed).length;

  return (
    <div className="animate-fade-in space-y-5">
      <h1 className="text-2xl font-bold">Workout History</h1>

      <Card>
        <CardHeader>
          <CardTitle>Workouts per week</CardTitle>
        </CardHeader>
        {chartData.length > 0 ? (
          <SimpleBarChart data={chartData} dataKey="count" xKey="week" />
        ) : (
          <p className="py-8 text-center text-sm text-ink-400">Complete a workout to see your trend here.</p>
        )}
        <p className="mt-2 text-center text-sm text-ink-400">{completedCount} workouts completed total</p>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personal records</CardTitle>
        </CardHeader>
        {prSets.length > 0 ? (
          <ul className="space-y-2">
            {prSets.map((s) => (
              <li key={s.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><Trophy size={14} className="text-accent" /> {s.exercise}</span>
                <span className="font-medium">{s.weightKg}kg × {s.reps}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-400">No PRs logged yet — add weight to your sets to start tracking.</p>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent workouts</CardTitle>
        </CardHeader>
        {workouts.length > 0 ? (
          <ul className="divide-y divide-ink-100 dark:divide-ink-700">
            {workouts.slice(0, 12).map((w) => (
              <li key={w.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium">Day {w.day} · {w.splitDay}</p>
                  <p className="text-xs text-ink-400">{new Date(w.date).toLocaleDateString()}</p>
                </div>
                <span className={w.completed ? "text-accent" : "text-ink-400"}>{w.completed ? "Completed" : "Skipped"}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-400">No workouts logged yet.</p>
        )}
      </Card>
    </div>
  );
}
