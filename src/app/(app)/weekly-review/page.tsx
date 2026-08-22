import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { currentProgramDay, PROGRAM_LENGTH } from "@/lib/program";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewForm } from "@/components/weekly-review/review-form";

export default async function WeeklyReviewPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);
  const weekNumber = Math.ceil(day / 7);
  const startDay = (weekNumber - 1) * 7 + 1;
  const endDay = Math.min(weekNumber * 7, PROGRAM_LENGTH);

  const [existingReview, pastReviews] = await Promise.all([
    prisma.weeklyReview.findUnique({ where: { userId_weekNumber: { userId: user.id, weekNumber } } }),
    prisma.weeklyReview.findMany({ where: { userId: user.id }, orderBy: { weekNumber: "desc" }, take: 8 }),
  ]);

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Weekly Review</h1>
        <p className="text-sm text-ink-400">Week {weekNumber} · Day {startDay}–{endDay}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{existingReview ? "This week's report" : "Reflect on this week"}</CardTitle>
        </CardHeader>
        {existingReview ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed">{existingReview.report}</p>
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div><p className="font-semibold">{existingReview.workoutsCount}</p><p className="text-xs text-ink-400">workouts</p></div>
              <div><p className="font-semibold">{existingReview.readingMinutes}</p><p className="text-xs text-ink-400">min read</p></div>
              <div><p className="font-semibold">{existingReview.focusHours}h</p><p className="text-xs text-ink-400">focus</p></div>
            </div>
          </div>
        ) : (
          <ReviewForm weekNumber={weekNumber} startDay={startDay} endDay={endDay} />
        )}
      </Card>

      {pastReviews.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Past reviews</CardTitle>
          </CardHeader>
          <ul className="space-y-3 divide-y divide-ink-100 dark:divide-ink-700">
            {pastReviews.map((r) => (
              <li key={r.id} className="pt-3 text-sm first:pt-0">
                <p className="mb-1 font-medium">Week {r.weekNumber}</p>
                <p className="text-ink-500 dark:text-ink-300">{r.report}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
