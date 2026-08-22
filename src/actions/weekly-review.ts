"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";

export async function submitWeeklyReview(input: {
  weekNumber: number;
  startDay: number;
  endDay: number;
  whatImproved: string;
  nextWeekChange: string;
}) {
  const user = await requireUser();
  const { weekNumber, startDay, endDay, whatImproved, nextWeekChange } = input;

  const [workouts, readingAgg, focusAgg, conversations, dates] = await Promise.all([
    prisma.workout.count({ where: { userId: user.id, day: { gte: startDay, lte: endDay }, completed: true } }),
    prisma.readingSession.aggregate({ where: { userId: user.id, day: { gte: startDay, lte: endDay } }, _sum: { minutes: true } }),
    prisma.businessTask.aggregate({ where: { userId: user.id, day: { gte: startDay, lte: endDay } }, _sum: { focusMinutes: true } }),
    prisma.conversation.count({ where: { userId: user.id, day: { gte: startDay, lte: endDay }, isNewPerson: true } }),
    prisma.dateEntry.count({ where: { userId: user.id, day: { gte: startDay, lte: endDay } } }),
  ]);

  const readingMinutes = readingAgg._sum.minutes ?? 0;
  const focusHours = Math.round(((focusAgg._sum.focusMinutes ?? 0) / 60) * 10) / 10;

  const report = [
    `Week ${weekNumber} (Day ${startDay}-${endDay}): ${workouts} workout${workouts === 1 ? "" : "s"}, ${readingMinutes} min of reading, ${focusHours}h of focused work.`,
    `${conversations} new conversation${conversations === 1 ? "" : "s"} and ${dates} meaningful dating interaction${dates === 1 ? "" : "s"}.`,
    whatImproved ? `Improved: ${whatImproved}.` : "",
    nextWeekChange ? `Next week: ${nextWeekChange}.` : "",
  ].filter(Boolean).join(" ");

  await prisma.weeklyReview.upsert({
    where: { userId_weekNumber: { userId: user.id, weekNumber } },
    update: {
      workoutsCount: workouts, readingMinutes, focusHours,
      newConversations: conversations, meaningfulDates: dates,
      whatImproved, nextWeekChange, report,
    },
    create: {
      userId: user.id, weekNumber, startDay, endDay,
      workoutsCount: workouts, readingMinutes, focusHours,
      newConversations: conversations, meaningfulDates: dates,
      whatImproved, nextWeekChange, report,
    },
  });

  revalidatePath("/weekly-review");
}
