import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { currentProgramDay } from "@/lib/program";
import { parseChecklist, GROOMING_ITEMS } from "@/lib/grooming";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { GroomingChecklistCard } from "@/components/grooming/checklist";

export default async function GroomingPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);

  const [todayLog, last7Logs] = await Promise.all([
    prisma.groomingLog.findUnique({ where: { userId_day: { userId: user.id, day } } }),
    prisma.groomingLog.findMany({ where: { userId: user.id, day: { gte: Math.max(1, day - 6) } } }),
  ]);

  const weeklyRate =
    last7Logs.length > 0
      ? Math.round(
          (last7Logs.reduce((sum, log) => {
            const c = parseChecklist(log.checklist);
            return sum + Object.values(c).filter(Boolean).length;
          }, 0) /
            (last7Logs.length * GROOMING_ITEMS.length)) *
            100
        )
      : 0;

  return (
    <div className="animate-fade-in space-y-5">
      <h1 className="text-2xl font-bold">Grooming</h1>

      <Card>
        <CardHeader>
          <CardTitle>Today's routine</CardTitle>
        </CardHeader>
        <GroomingChecklistCard initial={parseChecklist(todayLog?.checklist)} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Weekly review</CardTitle>
        </CardHeader>
        <p className="text-3xl font-bold">{weeklyRate}%</p>
        <p className="text-sm text-ink-400">average routine completion over the last {last7Logs.length || 0} logged day{last7Logs.length === 1 ? "" : "s"}.</p>
        {weeklyRate < 70 && last7Logs.length > 0 && (
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">
            Small daily habits compound — try tying your grooming routine to something you already do every morning.
          </p>
        )}
      </Card>
    </div>
  );
}
