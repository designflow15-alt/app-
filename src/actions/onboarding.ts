"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { TASK_CATEGORIES } from "@/lib/program";

const onboardingSchema = z.object({
  name: z.string().min(1).max(80),
  age: z.coerce.number().int().min(13).max(100),
  mainGoal: z.string().min(1),
  fitnessLevel: z.enum(["beginner", "intermediate", "advanced"]),
  readingHabit: z.enum(["none", "occasional", "regular"]),
  workGoal: z.string().min(1),
  socialConfidence: z.enum(["low", "medium", "high"]),
  datingGoal: z.string().min(1),
  wakeTime: z.string().min(1),
  sleepTime: z.string().min(1),
  workoutLocation: z.enum(["gym", "home", "mma", "running"]),
  workoutTime: z.string().min(1),
  dailyAvailableTime: z.string().min(1),
  readingTime: z.string().min(1),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

export async function completeOnboarding(input: OnboardingInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await requireUser();
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check your answers." };
  }
  const d = parsed.data;

  const workoutLevel = d.fitnessLevel;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        name: d.name,
        age: d.age,
        mainGoal: d.mainGoal,
        fitnessLevel: d.fitnessLevel,
        readingHabit: d.readingHabit,
        workGoal: d.workGoal,
        socialConfidence: d.socialConfidence,
        datingGoal: d.datingGoal,
        wakeTime: d.wakeTime,
        sleepTime: d.sleepTime,
        workoutLocation: d.workoutLocation,
        workoutLevel,
        workoutTime: d.workoutTime,
        dailyAvailableTime: d.dailyAvailableTime,
        readingTime: d.readingTime,
        startDate: new Date(),
        onboardingComplete: true,
      },
    }),
    ...TASK_CATEGORIES.map((c) =>
      prisma.habit.upsert({
        where: { id: `${user.id}-${c.key}` },
        update: {},
        create: {
          id: `${user.id}-${c.key}`,
          userId: user.id,
          category: c.key,
          title: c.label,
          active: true,
        },
      })
    ),
    ...["workout", "reading", "business", "social", "grooming", "discipline"].map((category) =>
      prisma.streak.upsert({
        where: { userId_category: { userId: user.id, category } },
        update: {},
        create: { userId: user.id, category, current: 0, best: 0 },
      })
    ),
  ]);

  revalidatePath("/home");
  return { ok: true };
}
