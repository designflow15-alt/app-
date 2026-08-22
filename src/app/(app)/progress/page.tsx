import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { currentProgramDay, progressPercent } from "@/lib/program";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { TimelineHeatmap } from "@/components/progress/timeline-heatmap";
import { SimpleLineChart } from "@/components/charts/simple-line-chart";

export default async function ProgressPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);

  const [scores, workoutsCompleted, readingAgg, booksCompleted, conversations, socialEvents, dates, focusAgg, streaks] = await Promise.all([
    prisma.dailyScore.findMany({ where: { userId: user.id }, orderBy: { day: "asc" } }),
    prisma.workout.count({ where: { userId: user.id, completed: true } }),
    prisma.readingSession.aggregate({ where: { userId: user.id }, _sum: { minutes: true } }),
    prisma.book.count({ where: { userId: user.id, status: "completed" } }),
    prisma.conversation.count({ where: { userId: user.id } }),
    prisma.socialActivity.count({ where: { userId: user.id } }),
    prisma.dateEntry.count({ where: { userId: user.id } }),
    prisma.businessTask.aggregate({ where: { userId: user.id }, _sum: { focusMinutes: true } }),
    prisma.streak.findMany({ where: { userId: user.id } }),
  ]);

  const scoreMap = new Map(scores.map((s) => [s.day, s.score]));
  const discipline = streaks.find((s) => s.category === "discipline");
  const completionPercent = scores.length > 0 ? Math.round((scores.filter((s) => s.score >= 4).length / day) * 100) : 0;

  const chartData = scores.map((s) => ({ day: s.day, score: s.score }));

  const stats = [
    { label: "Workouts", value: workoutsCompleted },
    { label: "Reading hours", value: Math.round(((readingAgg._sum.minutes ?? 0) / 60) * 10) / 10 },
    { label: "Books finished", value: booksCompleted },
    { label: "Conversations", value: conversations },
    { label: "Social events", value: socialEvents },
    { label: "Dates logged", value: dates },
    { label: "Business hours", value: Math.round(((focusAgg._sum.focusMinutes ?? 0) / 60) * 10) / 10 },
    { label: "Best streak", value: `${discipline?.best ?? 0}d` },
  ];

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">90-Day Progress</h1>
          <p className="text-sm text-ink-400">Day {day} of 90</p>
        </div>
        <ProgressRing percent={progressPercent(day)} label={`${progressPercent(day)}%`} size={90} strokeWidth={8} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Day 1 → 90 timeline</CardTitle>
        </CardHeader>
        <TimelineHeatmap scores={scoreMap} currentDay={day} />
        <p className="mt-3 text-xs text-ink-400">{completionPercent}% of days so far scored Good or Excellent.</p>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="text-center !p-3">
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-xs text-ink-400">{s.label}</p>
          </Card>
        ))}
      </div>

      {chartData.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Daily score trend</CardTitle>
          </CardHeader>
          <SimpleLineChart data={chartData} dataKey="score" xKey="day" domain={[0, 5]} />
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Streaks</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {streaks.map((s) => (
            <div key={s.category} className="rounded-xl bg-ink-50 p-3 text-center dark:bg-ink-800/60">
              <p className="text-lg font-bold">{s.current}</p>
              <p className="text-xs capitalize text-ink-400">{s.category} · best {s.best}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
