import { prisma } from "@/lib/prisma";
import { achievementsEarned, achievementByKey } from "@/lib/achievements";
import { currentProgramDay } from "@/lib/program";

const CATEGORY_FIELDS = {
  workout: "workoutDone",
  reading: "readingDone",
  business: "businessDone",
  social: "socialDone",
  grooming: "groomingDone",
} as const;

// A day "counts" toward the discipline streak when the user hit at least
// a Good score (4/5).
const DISCIPLINE_THRESHOLD = 4;

function longestAndCurrentRun(flags: boolean[]): { current: number; best: number } {
  let best = 0;
  let run = 0;
  for (const f of flags) {
    run = f ? run + 1 : 0;
    if (run > best) best = run;
  }
  // current = trailing run at the end of the array
  let current = 0;
  for (let i = flags.length - 1; i >= 0; i--) {
    if (flags[i]) current++;
    else break;
  }
  return { current, best };
}

export async function recomputeStreaksAndAchievements(userId: string) {
  const scores = await prisma.dailyScore.findMany({ where: { userId }, orderBy: { day: "asc" } });

  const categories = Object.entries(CATEGORY_FIELDS) as [keyof typeof CATEGORY_FIELDS, string][];
  for (const [category, field] of categories) {
    const flags = scores.map((s) => Boolean((s as any)[field]));
    const { current, best } = longestAndCurrentRun(flags);
    await prisma.streak.upsert({
      where: { userId_category: { userId, category } },
      update: { current, best, lastDate: scores.at(-1)?.date },
      create: { userId, category, current, best, lastDate: scores.at(-1)?.date },
    });
  }

  const disciplineFlags = scores.map((s) => s.score >= DISCIPLINE_THRESHOLD);
  const discipline = longestAndCurrentRun(disciplineFlags);
  await prisma.streak.upsert({
    where: { userId_category: { userId, category: "discipline" } },
    update: { current: discipline.current, best: discipline.best, lastDate: scores.at(-1)?.date },
    create: { userId, category: "discipline", current: discipline.current, best: discipline.best, lastDate: scores.at(-1)?.date },
  });

  // Achievements
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  const [workoutsCompleted, booksCompleted, conversationsLogged, datesLogged] = await Promise.all([
    prisma.workout.count({ where: { userId, completed: true } }),
    prisma.book.count({ where: { userId, status: "completed" } }),
    prisma.conversation.count({ where: { userId, completed: true } }),
    prisma.dateEntry.count({ where: { userId } }),
  ]);

  const earnedKeys = achievementsEarned({
    workoutsCompleted,
    disciplineStreak: discipline.best,
    booksCompleted,
    conversationsLogged,
    datesLogged,
    currentDay: user.startDate ? currentProgramDay(user.startDate) : 0,
  });

  for (const key of earnedKeys) {
    const def = achievementByKey(key);
    if (!def) continue;
    await prisma.achievement.upsert({
      where: { userId_key: { userId, key } },
      update: {},
      create: { userId, key, title: def.title, description: def.description, icon: def.icon },
    });
  }
}
