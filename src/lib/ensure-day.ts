import { prisma } from "@/lib/prisma";
import { socialTargetForDay } from "@/lib/program";
import { splitForDate, type WorkoutLocation, type WorkoutLevel } from "@/lib/workouts";
import type { User } from "@prisma/client";

// Idempotently makes sure the 5 core DailyTask rows exist for a given
// program day, using the user's profile to decide titles/targets.
export async function ensureDailyTasks(user: User, day: number, date: Date) {
  const split = splitForDate(
    (user.workoutLocation as WorkoutLocation) ?? "gym",
    (user.workoutLevel as WorkoutLevel) ?? "beginner",
    date
  );
  const socialTarget = socialTargetForDay(day);

  const defs = [
    { category: "workout", title: split.isRecovery ? "Recovery: mobility & stretching" : `Workout: ${split.label}` },
    { category: "reading", title: "Read 30 minutes" },
    { category: "business", title: "Work 3 focused hours" },
    { category: "social", title: `Talk to ${socialTarget} new ${socialTarget === 1 ? "person" : "people"}` },
    { category: "grooming", title: "Grooming routine" },
  ] as const;

  const results = await Promise.all(
    defs.map((d) =>
      prisma.dailyTask.upsert({
        where: { userId_day_category: { userId: user.id, day, category: d.category } },
        update: {},
        create: { userId: user.id, day, date, category: d.category, title: d.title },
      })
    )
  );

  return results;
}
