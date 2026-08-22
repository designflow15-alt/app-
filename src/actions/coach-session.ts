"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import type { TranscriptTurn, CoachFeedback, ScenarioKey } from "@/lib/conversation-coach";

export async function saveCoachSession(scenario: ScenarioKey, transcript: TranscriptTurn[], feedback: CoachFeedback) {
  const user = await requireUser();
  await prisma.coachSession.create({
    data: {
      userId: user.id,
      scenario,
      transcript: JSON.stringify(transcript),
      feedback: JSON.stringify(feedback),
    },
  });
  revalidatePath("/conversation-coach");
}
