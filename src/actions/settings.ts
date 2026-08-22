"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";
import type { NotificationPrefs } from "@/lib/notifications";

export async function updateNotificationPrefs(prefs: NotificationPrefs) {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { notificationPrefs: JSON.stringify(prefs) } });
  revalidatePath("/settings");
}

export async function updateProfile(input: { name: string }) {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { name: input.name } });
  revalidatePath("/settings");
}

export async function deleteMyAccount() {
  const user = await requireUser();
  await prisma.user.delete({ where: { id: user.id } });
}
