"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { currentProgramDay, dateForDay } from "@/lib/program";
import { ensureDailyTasks } from "@/lib/ensure-day";
import { recomputeDailyScore } from "@/lib/daily-score";

export async function addBook(input: { title: string; author?: string; category?: string; totalPages?: number }) {
  const user = await requireUser();
  const book = await prisma.book.create({
    data: {
      userId: user.id,
      title: input.title,
      author: input.author,
      category: input.category,
      totalPages: input.totalPages,
      status: "reading",
    },
  });
  revalidatePath("/read");
  return book;
}

export async function logReadingSession(bookId: string | null, minutes: number, pagesRead: number) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);

  await prisma.readingSession.create({
    data: { userId: user.id, bookId: bookId ?? undefined, day, date, minutes, pagesRead },
  });

  if (bookId && pagesRead > 0) {
    await prisma.book.update({ where: { id: bookId }, data: { currentPage: { increment: pagesRead } } });
  }

  const tasks = await ensureDailyTasks(user, day, date);
  const readingTask = tasks.find((t) => t.category === "reading");
  if (readingTask && !readingTask.completed) {
    await prisma.dailyTask.update({ where: { id: readingTask.id }, data: { completed: true, completedAt: new Date() } });
  }
  await recomputeDailyScore(user.id, day, date);

  revalidatePath("/read");
  revalidatePath("/home");
}

export async function completeBook(bookId: string) {
  const user = await requireUser();
  const book = await prisma.book.findFirst({ where: { id: bookId, userId: user.id } });
  if (!book) throw new Error("Book not found");
  await prisma.book.update({ where: { id: bookId }, data: { status: "completed", completedAt: new Date() } });
  revalidatePath("/read");
}

export async function addBookNote(bookId: string, learned: string, surprised: string, willApply: string) {
  const user = await requireUser();
  const day = user.startDate ? currentProgramDay(user.startDate) : null;
  await prisma.bookNote.create({
    data: { userId: user.id, bookId, day: day ?? undefined, learned, surprised, willApply },
  });
  revalidatePath("/read");
}
