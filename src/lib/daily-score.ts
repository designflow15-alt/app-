import { prisma } from "@/lib/prisma";
import { XP_REWARDS } from "@/lib/xp";
import { recomputeStreaksAndAchievements } from "@/lib/streaks";
import type { TaskCategory } from "@/lib/program";

// Recomputes the DailyScore row for a given program day from the current
// DailyTask completion state, reconciles the user's XP total against the
// previous score for that day, and refreshes streaks/achievements.
export async function recomputeDailyScore(userId: string, day: number, date: Date) {
  const tasks = await prisma.dailyTask.findMany({ where: { userId, day } });

  const doneByCategory: Record<TaskCategory, boolean> = {
    workout: false,
    reading: false,
    business: false,
    social: false,
    grooming: false,
  };
  for (const t of tasks) {
    if (t.category in doneByCategory && t.completed) {
      doneByCategory[t.category as TaskCategory] = true;
    }
  }

  const score = Object.values(doneByCategory).filter(Boolean).length;
  const xpEarned = (Object.keys(doneByCategory) as TaskCategory[])
    .filter((c) => doneByCategory[c])
    .reduce((sum, c) => sum + XP_REWARDS[c], 0);

  const existing = await prisma.dailyScore.findUnique({ where: { userId_day: { userId, day } } });
  const previousXp = existing?.xpEarned ?? 0;
  const xpDiff = xpEarned - previousXp;

  await prisma.dailyScore.upsert({
    where: { userId_day: { userId, day } },
    update: {
      score,
      xpEarned,
      workoutDone: doneByCategory.workout,
      readingDone: doneByCategory.reading,
      businessDone: doneByCategory.business,
      socialDone: doneByCategory.social,
      groomingDone: doneByCategory.grooming,
    },
    create: {
      userId,
      day,
      date,
      score,
      xpEarned,
      workoutDone: doneByCategory.workout,
      readingDone: doneByCategory.reading,
      businessDone: doneByCategory.business,
      socialDone: doneByCategory.social,
      groomingDone: doneByCategory.grooming,
    },
  });

  if (xpDiff !== 0) {
    await prisma.user.update({ where: { id: userId }, data: { xp: { increment: xpDiff } } });
  }

  await recomputeStreaksAndAchievements(userId);

  return { score, doneByCategory };
}
