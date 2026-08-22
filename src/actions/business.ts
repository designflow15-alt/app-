"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { currentProgramDay, dateForDay } from "@/lib/program";
import { ensureDailyTasks } from "@/lib/ensure-day";
import { recomputeDailyScore } from "@/lib/daily-score";

async function markBusinessTaskDoneIfNeeded(userId: string, day: number, date: Date) {
  const tasks = await ensureDailyTasks(await prisma.user.findUniqueOrThrow({ where: { id: userId } }), day, date);
  const businessTask = tasks.find((t) => t.category === "business");
  if (businessTask && !businessTask.completed) {
    await prisma.dailyTask.update({ where: { id: businessTask.id }, data: { completed: true, completedAt: new Date() } });
    await recomputeDailyScore(userId, day, date);
  }
}

export async function addBusinessTask(title: string) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);
  await prisma.businessTask.create({ data: { userId: user.id, day, date, title } });
  revalidatePath("/business");
}

export async function toggleBusinessTask(id: string, completed: boolean) {
  const user = await requireUser();
  const task = await prisma.businessTask.findFirst({ where: { id, userId: user.id } });
  if (!task) throw new Error("Task not found");
  await prisma.businessTask.update({ where: { id }, data: { completed } });
  if (completed) await markBusinessTaskDoneIfNeeded(user.id, task.day, task.date);
  revalidatePath("/business");
}

export async function logFocusSession(minutes: number) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);
  await prisma.businessTask.create({
    data: { userId: user.id, day, date, title: "Focus session", completed: true, focusMinutes: minutes },
  });
  await markBusinessTaskDoneIfNeeded(user.id, day, date);
  revalidatePath("/business");
  revalidatePath("/home");
}

export async function logRevenue(input: { revenue?: number; leads?: number; clients?: number }) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);
  await prisma.businessTask.create({
    data: { userId: user.id, day, date, title: "Business update", completed: true, ...input },
  });
  revalidatePath("/business");
}

export async function setRevenueGoal(goal: number) {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { revenueGoal: goal } });
  revalidatePath("/business");
}
