import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { StreakBadge } from "@/components/ui/streak-badge";
import { ReadingSessionPanel } from "@/components/reading/reading-session-panel";
import { AddBookForm } from "@/components/reading/add-book-form";
import { ThreeLessonsForm } from "@/components/reading/three-lessons-form";
import { CompleteBookButton } from "@/components/reading/complete-book-button";
import { READING_TARGET_MINUTES } from "@/lib/books";
import { ProgressBar } from "@/components/ui/progress-ring";

export default async function ReadPage() {
  const user = await requireOnboardedUser();

  const [readingBooks, completedBooks, readingStreak, totalMinutesAgg, notes] = await Promise.all([
    prisma.book.findMany({ where: { userId: user.id, status: "reading" }, orderBy: { startedAt: "desc" } }),
    prisma.book.count({ where: { userId: user.id, status: "completed" } }),
    prisma.streak.findUnique({ where: { userId_category: { userId: user.id, category: "reading" } } }),
    prisma.readingSession.aggregate({ where: { userId: user.id }, _sum: { minutes: true } }),
    prisma.bookNote.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5, include: { book: true } }),
  ]);

  const currentBook = readingBooks[0] ?? null;
  const totalMinutes = totalMinutesAgg._sum.minutes ?? 0;

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Read</h1>
        {readingStreak && readingStreak.current > 0 && <StreakBadge days={readingStreak.current} />}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{completedBooks}</p>
          <p className="text-xs text-ink-400">books finished</p>
        </Card>
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{Math.round(totalMinutes / 60)}h</p>
          <p className="text-xs text-ink-400">total reading</p>
        </Card>
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{readingStreak?.best ?? 0}</p>
          <p className="text-xs text-ink-400">best streak</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current book</CardTitle>
        </CardHeader>
        {currentBook ? (
          <div className="space-y-4">
            <div>
              <p className="text-lg font-semibold">{currentBook.title}</p>
              <p className="text-sm text-ink-400">{currentBook.author ?? "Unknown author"}</p>
              {currentBook.totalPages ? (
                <div className="mt-2">
                  <ProgressBar percent={(currentBook.currentPage / currentBook.totalPages) * 100} />
                  <p className="mt-1 text-xs text-ink-400">{currentBook.currentPage} / {currentBook.totalPages} pages</p>
                </div>
              ) : (
                <p className="mt-1 text-xs text-ink-400">{currentBook.currentPage} pages read</p>
              )}
            </div>
            <ReadingSessionPanel bookId={currentBook.id} />
            <p className="text-xs text-ink-400">Daily target: {READING_TARGET_MINUTES} minutes</p>
            <CompleteBookButton bookId={currentBook.id} />

            <div className="border-t border-ink-100 pt-4 dark:border-ink-700">
              <p className="mb-2 text-sm font-semibold">3 Lessons — reflect on today's reading</p>
              <ThreeLessonsForm bookId={currentBook.id} />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-ink-400">No book started yet. Pick one below to begin.</p>
            <ReadingSessionPanel bookId={null} />
          </div>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your library</CardTitle>
        </CardHeader>
        <AddBookForm />
      </Card>

      {notes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent reflections</CardTitle>
          </CardHeader>
          <ul className="space-y-3">
            {notes.map((n) => (
              <li key={n.id} className="rounded-xl bg-ink-50 p-3 text-sm dark:bg-ink-800/60">
                <p className="mb-1 font-medium">{n.book.title}</p>
                {n.learned && <p className="text-ink-500 dark:text-ink-300"><span className="font-medium">Learned:</span> {n.learned}</p>}
                {n.willApply && <p className="text-ink-500 dark:text-ink-300"><span className="font-medium">Will apply:</span> {n.willApply}</p>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
