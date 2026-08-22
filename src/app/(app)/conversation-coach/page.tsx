import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { PracticeSession } from "@/components/coach/practice-session";

export default async function ConversationCoachPage() {
  const user = await requireOnboardedUser();
  const pastSessions = await prisma.coachSession.count({ where: { userId: user.id } });

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Conversation Coach</h1>
        <p className="text-sm text-ink-400">Practice real conversations in a safe space. {pastSessions > 0 && `${pastSessions} sessions completed.`}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Choose a scenario</CardTitle>
        </CardHeader>
        <PracticeSession />
      </Card>
    </div>
  );
}
