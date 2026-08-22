"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { currentProgramDay, dateForDay } from "@/lib/program";
import { recomputeStreaksAndAchievements } from "@/lib/streaks";

export async function addDateEntry(input: {
  personInitials?: string;
  location?: string;
  whatWeTalkedAbout?: string;
  howIFelt?: string;
  whatILiked?: string;
  compatibilityScore?: number;
  stage: string;
  nextStep?: string;
}) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);

  await prisma.dateEntry.create({
    data: { userId: user.id, day, date, ...input },
  });

  await recomputeStreaksAndAchievements(user.id);
  revalidatePath("/dating");
}
