import Link from "next/link";
import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { ensureDailyTasks } from "@/lib/ensure-day";
import { currentProgramDay, dateForDay, phaseForDay, progressPercent } from "@/lib/program";
import { splitForDate, type WorkoutLocation, type WorkoutLevel } from "@/lib/workouts";
import { socialChallengeForDay } from "@/lib/social-challenges";
import { computeMissStatus } from "@/lib/never-miss-twice";
import { RECOVERY_PLAN, oneMissedDayMessage, scoreLabel, average, roundTo } from "@/lib/scoring";
import { generateCoachMessage } from "@/lib/ai-coach";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { StreakBadge } from "@/components/ui/streak-badge";
import { DailyTaskRow } from "@/components/dashboard/daily-task-row";
import { LevelBar } from "@/components/dashboard/level-bar";
import { Bot, Dumbbell, BookOpen, MessageCircle, AlertTriangle } from "lucide-react";

export default async function HomePage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);
  const phase = phaseForDay(day);

  await ensureDailyTasks(user, day, date);

  const [tasks, recentScores, allScores, streaks, currentBook] = await Promise.all([
    prisma.dailyTask.findMany({ where: { userId: user.id, day }, orderBy: { createdAt: "asc" } }),
    prisma.dailyScore.findMany({
      where: { userId: user.id, day: { gte: Math.max(1, day - 6) } },
      orderBy: { day: "asc" },
    }),
    prisma.dailyScore.findMany({ where: { userId: user.id }, orderBy: { day: "asc" } }),
    prisma.streak.findMany({ where: { userId: user.id } }),
    prisma.book.findFirst({ where: { userId: user.id, status: "reading" }, orderBy: { startedAt: "desc" } }),
  ]);

  const todayScore = tasks.filter((t) => t.completed).length;
  const disciplineStreak = streaks.find((s) => s.category === "discipline")?.current ?? 0;

  const last30 = allScores.filter((s) => s.day >= Math.max(1, day - 29));
  const weeklyAvg = average(recentScores.map((s) => s.score));
  const monthlyAvg = average(last30.map((s) => s.score));
  const totalAvg = average(allScores.map((s) => s.score));

  const missStatus = computeMissStatus(
    allScores.map((s) => ({ day: s.day, score: s.score })),
    day
  );

  const coachMessage = generateCoachMessage({
    last7: recentScores.map((s) => ({
      workoutDone: s.workoutDone,
      readingDone: s.readingDone,
      businessDone: s.businessDone,
      socialDone: s.socialDone,
      groomingDone: s.groomingDone,
    })),
    disciplineStreak,
    missedYesterday: missStatus.missedYesterday,
  });

  const split = splitForDate((user.workoutLocation as WorkoutLocation) ?? "gym", (user.workoutLevel as WorkoutLevel) ?? "beginner", date);
  const challenge = socialChallengeForDay(day);

  return (
    <div className="animate-fade-in space-y-5">
      {missStatus.missedTwoInARow ? (
        <Card className="border-accent/30 bg-accent/5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 shrink-0 text-accent" size={20} />
            <div>
              <p className="font-semibold">Let's get back on track — no shame, just a reset.</p>
              <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">A couple of days slipped. Here's a light recovery plan for today:</p>
              <ul className="mt-2 space-y-1 text-sm">
                {RECOVERY_PLAN.map((r) => (
                  <li key={r.category} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {r.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      ) : missStatus.missedYesterday ? (
        <Card className="border-accent/30 bg-accent/5">
          <p className="text-sm font-medium">{oneMissedDayMessage()}</p>
        </Card>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-400">Day {day} / 90</p>
            <h1 className="mt-1 text-2xl font-bold">{phase.title}</h1>
            <p className="text-sm text-ink-400">{phase.name} · {phase.startDay}–{phase.endDay}</p>
            {disciplineStreak > 0 && <StreakBadge days={disciplineStreak} className="mt-3" />}
          </div>
          <ProgressRing percent={progressPercent(day)} label={`${progressPercent(day)}%`} sublabel="complete" />
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Today's score</CardTitle>
          <span className="text-sm font-semibold text-ink-500 dark:text-ink-300">{scoreLabel(todayScore)}</span>
        </CardHeader>
        <div className="mb-4 flex items-end gap-2">
          <span className="text-4xl font-bold tabular-nums">{todayScore}</span>
          <span className="mb-1 text-lg text-ink-400">/ 5</span>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center text-sm">
          <div>
            <p className="font-semibold">{roundTo(weeklyAvg)}</p>
            <p className="text-xs text-ink-400">7-day avg</p>
          </div>
          <div>
            <p className="font-semibold">{roundTo(monthlyAvg)}</p>
            <p className="text-xs text-ink-400">30-day avg</p>
          </div>
          <div>
            <p className="font-semibold">{roundTo(totalAvg)}</p>
            <p className="text-xs text-ink-400">90-day avg</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Today's missions</CardTitle>
        </CardHeader>
        <div>
          {tasks.map((t) => (
            <DailyTaskRow
              key={t.id}
              id={t.id}
              category={t.category}
              title={t.title}
              completed={t.completed}
              completedAt={t.completedAt}
              notes={t.notes}
              timerSeconds={t.timerSeconds}
            />
          ))}
        </div>
      </Card>

      <Card>
        <LevelBar xp={user.xp} />
      </Card>

      <Card className="bg-ink-950 text-white dark:bg-white dark:text-ink-950">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
            <Bot size={18} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">AI Coach</p>
            <p className="mt-1 text-sm leading-relaxed">{coachMessage}</p>
            <Link href="/coach" className="mt-2 inline-block text-xs font-medium text-accent hover:underline">
              View full analysis →
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/train" className="card block p-4 transition-transform hover:-translate-y-0.5">
          <div className="mb-2 flex items-center gap-2 text-accent"><Dumbbell size={18} /><span className="text-xs font-semibold uppercase tracking-wide">Next workout</span></div>
          <p className="font-semibold">{split.isRecovery ? "Recovery day" : split.label}</p>
          <p className="text-sm text-ink-400">{split.isRecovery ? "Walking, mobility, stretching" : `${split.exercises.length} exercises planned`}</p>
        </Link>

        <Link href="/read" className="card block p-4 transition-transform hover:-translate-y-0.5">
          <div className="mb-2 flex items-center gap-2 text-accent"><BookOpen size={18} /><span className="text-xs font-semibold uppercase tracking-wide">Current book</span></div>
          {currentBook ? (
            <>
              <p className="font-semibold">{currentBook.title}</p>
              <p className="text-sm text-ink-400">{currentBook.author ?? "Unknown author"} · page {currentBook.currentPage}{currentBook.totalPages ? `/${currentBook.totalPages}` : ""}</p>
            </>
          ) : (
            <p className="text-sm text-ink-400">No book started yet — pick one from the reading list.</p>
          )}
        </Link>

        <Link href="/social" className="card block p-4 transition-transform hover:-translate-y-0.5 sm:col-span-2">
          <div className="mb-2 flex items-center gap-2 text-accent"><MessageCircle size={18} /><span className="text-xs font-semibold uppercase tracking-wide">Today's social challenge</span></div>
          <p className="font-semibold">{challenge}</p>
        </Link>
      </div>
    </div>
  );
}
