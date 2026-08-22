"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { currentProgramDay, dateForDay } from "@/lib/program";
import { ensureDailyTasks } from "@/lib/ensure-day";
import { recomputeDailyScore } from "@/lib/daily-score";
import { parseChecklist, GROOMING_COMPLETE_THRESHOLD, type GroomingKey } from "@/lib/grooming";

export async function toggleGroomingItem(key: GroomingKey, value: boolean) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);

  const existing = await prisma.groomingLog.findUnique({ where: { userId_day: { userId: user.id, day } } });
  const checklist = parseChecklist(existing?.checklist);
  checklist[key] = value;

  await prisma.groomingLog.upsert({
    where: { userId_day: { userId: user.id, day } },
    update: { checklist: JSON.stringify(checklist) },
    create: { userId: user.id, day, date, checklist: JSON.stringify(checklist) },
  });

  const checkedCount = Object.values(checklist).filter(Boolean).length;
  const tasks = await ensureDailyTasks(user, day, date);
  const groomingTask = tasks.find((t) => t.category === "grooming");
  if (groomingTask) {
    const shouldComplete = checkedCount >= GROOMING_COMPLETE_THRESHOLD;
    if (shouldComplete !== groomingTask.completed) {
      await prisma.dailyTask.update({
        where: { id: groomingTask.id },
        data: { completed: shouldComplete, completedAt: shouldComplete ? new Date() : null },
      });
      await recomputeDailyScore(user.id, day, date);
    }
  }

  revalidatePath("/grooming");
  revalidatePath("/home");
  return checklist;
}
