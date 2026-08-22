import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { ACHIEVEMENT_CATALOG } from "@/lib/achievements";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default async function AchievementsPage() {
  const user = await requireOnboardedUser();
  const unlocked = await prisma.achievement.findMany({ where: { userId: user.id } });
  const unlockedKeys = new Set(unlocked.map((a) => a.key));

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Achievements</h1>
        <p className="text-sm text-ink-400">{unlockedKeys.size} / {ACHIEVEMENT_CATALOG.length} unlocked</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {ACHIEVEMENT_CATALOG.map((a) => {
          const isUnlocked = unlockedKeys.has(a.key);
          return (
            <Card key={a.key} className={cn("text-center transition-opacity", !isUnlocked && "opacity-40 grayscale")}>
              <p className="text-3xl">{a.icon}</p>
              <p className="mt-2 text-sm font-semibold">{a.title}</p>
              <p className="mt-1 text-xs text-ink-400">{a.description}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
