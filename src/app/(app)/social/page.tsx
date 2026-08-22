import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { currentProgramDay, socialTargetForDay } from "@/lib/program";
import { socialChallengeForDay } from "@/lib/social-challenges";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { StreakBadge } from "@/components/ui/streak-badge";
import { LogConversationForm } from "@/components/social/log-conversation-form";
import { LogActivityForm } from "@/components/social/log-activity-form";
import { average, roundTo } from "@/lib/scoring";

export default async function SocialPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);
  const target = socialTargetForDay(day);
  const challenge = socialChallengeForDay(day);

  const [todayConvos, allConvos, activities, socialStreak] = await Promise.all([
    prisma.conversation.findMany({ where: { userId: user.id, day } }),
    prisma.conversation.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.socialActivity.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.streak.findUnique({ where: { userId_category: { userId: user.id, category: "social" } } }),
  ]);

  const newPeopleMet = allConvos.filter((c) => c.isNewPerson).length;
  const avgConfidence = average(allConvos.filter((c) => c.confidenceRating).map((c) => c.confidenceRating!));

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Social</h1>
        {socialStreak && socialStreak.current > 0 && <StreakBadge days={socialStreak.current} />}
      </div>

      <Card className="border-accent/30 bg-accent/5">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">Today's challenge</p>
        <p className="mt-1 text-lg font-semibold">{challenge}</p>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{todayConvos.length} / {target} conversations logged today</p>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{allConvos.length}</p>
          <p className="text-xs text-ink-400">conversations</p>
        </Card>
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{newPeopleMet}</p>
          <p className="text-xs text-ink-400">new people</p>
        </Card>
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{avgConfidence ? roundTo(avgConfidence) : "–"}</p>
          <p className="text-xs text-ink-400">avg confidence</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Log a conversation</CardTitle>
        </CardHeader>
        <LogConversationForm target={target} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social activities</CardTitle>
        </CardHeader>
        <LogActivityForm />
        {activities.length > 0 && (
          <ul className="mt-4 space-y-2 divide-y divide-ink-100 dark:divide-ink-700">
            {activities.map((a) => (
              <li key={a.id} className="pt-2 text-sm first:pt-0">
                <span className="font-medium">{a.title}</span>
                <span className="ml-2 text-xs text-ink-400">{a.type} · Day {a.day}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {allConvos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent conversations</CardTitle>
          </CardHeader>
          <ul className="space-y-2 divide-y divide-ink-100 dark:divide-ink-700">
            {allConvos.slice(0, 8).map((c) => (
              <li key={c.id} className="pt-2 text-sm first:pt-0">
                <span className="font-medium">{c.isNewPerson ? "New person" : "Known contact"}</span>
                {c.context && <span className="text-ink-400"> · {c.context}</span>}
                <span className="ml-2 text-xs text-ink-400">Day {c.day}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
