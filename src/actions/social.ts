"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { currentProgramDay, dateForDay, socialTargetForDay } from "@/lib/program";
import { ensureDailyTasks } from "@/lib/ensure-day";
import { recomputeDailyScore } from "@/lib/daily-score";

export async function logConversation(input: { isNewPerson: boolean; context?: string; confidenceRating?: number; notes?: string }) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);

  await prisma.conversation.create({
    data: {
      userId: user.id,
      day,
      date,
      started: true,
      completed: true,
      isNewPerson: input.isNewPerson,
      context: input.context,
      confidenceRating: input.confidenceRating,
      notes: input.notes,
    },
  });

  const todayCount = await prisma.conversation.count({ where: { userId: user.id, day, completed: true } });
  const target = socialTargetForDay(day);

  const tasks = await ensureDailyTasks(user, day, date);
  const socialTask = tasks.find((t) => t.category === "social");
  if (socialTask && todayCount >= target && !socialTask.completed) {
    await prisma.dailyTask.update({ where: { id: socialTask.id }, data: { completed: true, completedAt: new Date() } });
    await recomputeDailyScore(user.id, day, date);
  }

  revalidatePath("/social");
  revalidatePath("/home");
  return { todayCount, target };
}

export async function logSocialActivity(input: { title: string; type?: string; notes?: string }) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);

  await prisma.socialActivity.create({
    data: { userId: user.id, day, date, title: input.title, type: input.type, notes: input.notes },
  });

  revalidatePath("/social");
}
