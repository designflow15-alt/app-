"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { recomputeDailyScore } from "@/lib/daily-score";

export async function toggleTask(taskId: string, completed: boolean) {
  const user = await requireUser();
  const task = await prisma.dailyTask.findFirst({ where: { id: taskId, userId: user.id } });
  if (!task) throw new Error("Task not found");

  await prisma.dailyTask.update({
    where: { id: taskId },
    data: { completed, completedAt: completed ? new Date() : null },
  });

  await recomputeDailyScore(user.id, task.day, task.date);
  revalidatePath("/home");
  revalidatePath("/progress");
}

export async function updateTaskNotes(taskId: string, notes: string) {
  const user = await requireUser();
  const task = await prisma.dailyTask.findFirst({ where: { id: taskId, userId: user.id } });
  if (!task) throw new Error("Task not found");
  await prisma.dailyTask.update({ where: { id: taskId }, data: { notes } });
  revalidatePath("/home");
}

export async function addTaskTimer(taskId: string, seconds: number) {
  const user = await requireUser();
  const task = await prisma.dailyTask.findFirst({ where: { id: taskId, userId: user.id } });
  if (!task) throw new Error("Task not found");
  await prisma.dailyTask.update({
    where: { id: taskId },
    data: { timerSeconds: { increment: seconds } },
  });
  revalidatePath("/home");
}
