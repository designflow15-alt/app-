"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { currentProgramDay, dateForDay } from "@/lib/program";
import { splitForDate, type WorkoutLocation, type WorkoutLevel } from "@/lib/workouts";
import { recomputeDailyScore } from "@/lib/daily-score";
import { ensureDailyTasks } from "@/lib/ensure-day";

export async function getOrCreateTodayWorkout() {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);
  const split = splitForDate((user.workoutLocation as WorkoutLocation) ?? "gym", (user.workoutLevel as WorkoutLevel) ?? "beginner", date);

  const existing = await prisma.workout.findFirst({ where: { userId: user.id, day }, include: { sets: true } });
  if (existing) return existing;

  return prisma.workout.create({
    data: { userId: user.id, day, date, splitDay: split.label, location: user.workoutLocation ?? "gym" },
    include: { sets: true },
  });
}

export async function logSet(workoutId: string, exercise: string, reps: number, weightKg: number | null) {
  const user = await requireUser();
  const workout = await prisma.workout.findFirst({ where: { id: workoutId, userId: user.id } });
  if (!workout) throw new Error("Workout not found");

  const setNumber = (await prisma.workoutSet.count({ where: { workoutId, exercise } })) + 1;

  let isPR = false;
  if (weightKg && weightKg > 0) {
    const best = await prisma.workoutSet.findFirst({
      where: { workout: { userId: user.id }, exercise },
      orderBy: { weightKg: "desc" },
    });
    if (!best?.weightKg || weightKg > best.weightKg) isPR = true;
  }

  await prisma.workoutSet.create({
    data: { workoutId, exercise, setNumber, reps, weightKg: weightKg ?? undefined, isPR },
  });

  revalidatePath("/train");
  return { isPR };
}

export async function completeWorkout(workoutId: string, durationSec: number, notes?: string) {
  const user = await requireUser();
  const workout = await prisma.workout.findFirst({ where: { id: workoutId, userId: user.id } });
  if (!workout) throw new Error("Workout not found");

  await prisma.workout.update({
    where: { id: workoutId },
    data: { completed: true, durationSec, notes },
  });

  const tasks = await ensureDailyTasks(user, workout.day, workout.date);
  const workoutTask = tasks.find((t) => t.category === "workout");
  if (workoutTask) {
    await prisma.dailyTask.update({
      where: { id: workoutTask.id },
      data: { completed: true, completedAt: new Date() },
    });
  }

  await recomputeDailyScore(user.id, workout.day, workout.date);
  revalidatePath("/train");
  revalidatePath("/home");
}
