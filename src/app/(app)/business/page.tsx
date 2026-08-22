import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { currentProgramDay } from "@/lib/program";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { FocusTimerCard } from "@/components/business/focus-timer-card";
import { BusinessTaskList } from "@/components/business/task-list";
import { RevenuePanel } from "@/components/business/revenue-panel";
import { SimpleBarChart } from "@/components/charts/simple-bar-chart";

export default async function BusinessPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);
  const week = Math.ceil(day / 7);
  const weekStart = (week - 1) * 7 + 1;

  const [todayTasks, weekTasks, allTasks] = await Promise.all([
    prisma.businessTask.findMany({ where: { userId: user.id, day }, orderBy: { createdAt: "asc" } }),
    prisma.businessTask.findMany({ where: { userId: user.id, day: { gte: weekStart, lte: week * 7 } } }),
    prisma.businessTask.findMany({ where: { userId: user.id } }),
  ]);

  const totalRevenue = allTasks.reduce((sum, t) => sum + (t.revenue ?? 0), 0);
  const weekFocusMinutes = weekTasks.reduce((sum, t) => sum + t.focusMinutes, 0);
  const todayFocusMinutes = todayTasks.reduce((sum, t) => sum + t.focusMinutes, 0);

  const dayMap = new Map<number, number>();
  for (const t of allTasks) dayMap.set(t.day, (dayMap.get(t.day) ?? 0) + t.focusMinutes);
  const chartData = Array.from(dayMap.entries())
    .sort((a, b) => a[0] - b[0])
    .slice(-14)
    .map(([d, minutes]) => ({ day: `D${d}`, hours: Math.round((minutes / 60) * 10) / 10 }));

  return (
    <div className="animate-fade-in space-y-5">
      <h1 className="text-2xl font-bold">Business</h1>

      <div className="grid grid-cols-2 gap-3">
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{Math.round((todayFocusMinutes / 60) * 10) / 10}h</p>
          <p className="text-xs text-ink-400">focused today (goal: 3h)</p>
        </Card>
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{Math.round((weekFocusMinutes / 60) * 10) / 10}h</p>
          <p className="text-xs text-ink-400">focused this week</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Focus timer</CardTitle>
        </CardHeader>
        <FocusTimerCard />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Today's tasks</CardTitle>
        </CardHeader>
        <BusinessTaskList initialTasks={todayTasks.filter((t) => t.title !== "Focus session" && t.title !== "Business update")} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Revenue & pipeline</CardTitle>
        </CardHeader>
        <RevenuePanel totalRevenue={totalRevenue} goal={user.revenueGoal ?? null} />
      </Card>

      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly productivity</CardTitle>
          </CardHeader>
          <SimpleBarChart data={chartData} dataKey="hours" xKey="day" />
        </Card>
      )}
    </div>
  );
}
