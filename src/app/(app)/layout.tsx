import { requireOnboardedUser } from "@/lib/current-user";
import { currentProgramDay } from "@/lib/program";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/nav/sidebar";
import { BottomNav } from "@/components/nav/bottom-nav";
import { Topbar } from "@/components/nav/topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);
  const discipline = await prisma.streak.findUnique({
    where: { userId_category: { userId: user.id, category: "discipline" } },
  });

  return (
    <div className="min-h-screen bg-ink-50 dark:bg-ink-950">
      <Sidebar />
      <div className="md:pl-60">
        <Topbar day={day} streak={discipline?.current ?? 0} name={user.name ?? ""} />
        <main className="mx-auto max-w-4xl px-4 pb-24 pt-5 md:px-8 md:pb-10">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
