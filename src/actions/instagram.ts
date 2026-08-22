"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import { currentProgramDay, dateForDay } from "@/lib/program";
import type { Pillar } from "@/lib/instagram";

export async function logInstagramPost(input: {
  type: "post" | "story";
  pillar: Pillar;
  caption?: string;
  likes?: number;
  comments?: number;
  profileVisits?: number;
  followerCountSnapshot?: number;
}) {
  const user = await requireUser();
  const day = currentProgramDay(user.startDate!);
  const date = dateForDay(user.startDate!, day);

  await prisma.instagramPost.create({
    data: { userId: user.id, day, date, ...input },
  });

  revalidatePath("/instagram");
}
