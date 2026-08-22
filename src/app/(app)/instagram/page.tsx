import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { currentProgramDay } from "@/lib/program";
import { WEEKLY_TARGETS } from "@/lib/instagram";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-ring";
import { PostForm } from "@/components/instagram/post-form";
import { IdeaGenerator } from "@/components/instagram/idea-generator";

export default async function InstagramPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);
  const week = Math.ceil(day / 7);
  const weekStart = (week - 1) * 7 + 1;

  const [weekPosts, allPosts, latestSnapshot] = await Promise.all([
    prisma.instagramPost.findMany({ where: { userId: user.id, day: { gte: weekStart, lte: week * 7 } } }),
    prisma.instagramPost.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.instagramPost.findFirst({
      where: { userId: user.id, followerCountSnapshot: { not: null } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const posts = weekPosts.filter((p) => p.type === "post").length;
  const stories = weekPosts.filter((p) => p.type === "story").length;
  const totalEngagement = allPosts.reduce((sum, p) => sum + (p.likes ?? 0) + (p.comments ?? 0), 0);

  return (
    <div className="animate-fade-in space-y-5">
      <h1 className="text-2xl font-bold">Instagram</h1>
      <p className="-mt-3 text-sm text-ink-400">Build a personal brand around real progress — not fake luxury or attention-seeking.</p>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-400">Posts this week</p>
          <p className="mb-2 text-2xl font-bold">{posts} / {WEEKLY_TARGETS.posts}</p>
          <ProgressBar percent={(posts / WEEKLY_TARGETS.posts) * 100} />
        </Card>
        <Card>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-400">Stories this week</p>
          <p className="mb-2 text-2xl font-bold">{stories} / {WEEKLY_TARGETS.stories}</p>
          <ProgressBar percent={(stories / WEEKLY_TARGETS.stories) * 100} />
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{latestSnapshot?.followerCountSnapshot ?? "–"}</p>
          <p className="text-xs text-ink-400">followers</p>
        </Card>
        <Card className="text-center !p-3">
          <p className="text-xl font-bold">{totalEngagement}</p>
          <p className="text-xs text-ink-400">total engagement</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Content idea generator</CardTitle>
        </CardHeader>
        <IdeaGenerator />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Log a post or story</CardTitle>
        </CardHeader>
        <PostForm />
      </Card>

      {allPosts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <ul className="space-y-2 divide-y divide-ink-100 dark:divide-ink-700">
            {allPosts.map((p) => (
              <li key={p.id} className="flex items-center justify-between pt-2 text-sm first:pt-0">
                <span className="capitalize">{p.type} · {p.pillar}</span>
                <span className="text-xs text-ink-400">Day {p.day} {p.likes ? `· ${p.likes} likes` : ""}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
