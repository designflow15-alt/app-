import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { currentProgramDay } from "@/lib/program";
import { computeMissStatus } from "@/lib/never-miss-twice";
import { generateCoachMessage } from "@/lib/ai-coach";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-ring";
import { Bot } from "lucide-react";

const CATEGORY_LABELS: { key: "workoutDone" | "readingDone" | "businessDone" | "socialDone" | "groomingDone"; label: string; icon: string }[] = [
  { key: "workoutDone", label: "Workout", icon: "🔥" },
  { key: "readingDone", label: "Reading", icon: "📚" },
  { key: "businessDone", label: "Business", icon: "💼" },
  { key: "socialDone", label: "Social", icon: "🗣️" },
  { key: "groomingDone", label: "Grooming", icon: "🧼" },
];

export default async function CoachPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);

  const [recentScores, allScores, streaks] = await Promise.all([
    prisma.dailyScore.findMany({ where: { userId: user.id, day: { gte: Math.max(1, day - 6) } }, orderBy: { day: "asc" } }),
    prisma.dailyScore.findMany({ where: { userId: user.id }, orderBy: { day: "asc" } }),
    prisma.streak.findMany({ where: { userId: user.id } }),
  ]);

  const discipline = streaks.find((s) => s.category === "discipline");
  const missStatus = computeMissStatus(allScores.map((s) => ({ day: s.day, score: s.score })), day);

  const message = generateCoachMessage({
    last7: recentScores.map((s) => ({
      workoutDone: s.workoutDone, readingDone: s.readingDone, businessDone: s.businessDone,
      socialDone: s.socialDone, groomingDone: s.groomingDone,
    })),
    disciplineStreak: discipline?.current ?? 0,
    missedYesterday: missStatus.missedYesterday,
  });

  const rates = CATEGORY_LABELS.map((c) => ({
    ...c,
    rate: recentScores.length ? Math.round((recentScores.filter((s) => s[c.key]).length / recentScores.length) * 100) : 0,
  }));

  return (
    <div className="animate-fade-in space-y-5">
      <h1 className="text-2xl font-bold">AI Coach</h1>

      <Card className="bg-ink-950 text-white dark:bg-white dark:text-ink-950">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
            <Bot size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Today's analysis</p>
            <p className="mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>7-day consistency by category</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          {rates.map((r) => (
            <div key={r.key}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{r.icon} {r.label}</span>
                <span className="text-ink-400">{r.rate}%</span>
              </div>
              <ProgressBar percent={r.rate} />
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Discipline streak</CardTitle>
        </CardHeader>
        <p className="text-3xl font-bold">🔥 {discipline?.current ?? 0} days</p>
        <p className="text-sm text-ink-400">Best: {discipline?.best ?? 0} days</p>
      </Card>
    </div>
  );
}
