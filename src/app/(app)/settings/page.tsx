import { requireOnboardedUser } from "@/lib/current-user";
import { currentProgramDay } from "@/lib/program";
import { parseNotificationPrefs } from "@/lib/notifications";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { NotificationSettings } from "@/components/settings/notification-settings";
import { DeleteAccountButton } from "@/components/settings/delete-account-button";
import { SignOutButton } from "@/components/nav/sign-out-button";
import { ThemeToggle } from "@/components/nav/theme-toggle";
import { ShieldCheck } from "lucide-react";

export default async function SettingsPage() {
  const user = await requireOnboardedUser();
  const day = currentProgramDay(user.startDate!);

  return (
    <div className="animate-fade-in space-y-5">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-lg font-semibold text-accent">
            {user.name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-ink-400">{user.email}</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <div className="flex items-center justify-between">
          <p className="text-sm">Dark / light mode</p>
          <ThemeToggle />
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <NotificationSettings initial={parseNotificationPrefs(user.notificationPrefs)} day={day} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Privacy</CardTitle>
        </CardHeader>
        <div className="flex items-start gap-2 text-sm text-ink-500 dark:text-ink-300">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent" />
          <p>
            90D only stores what the program needs to track your progress. Dating journal entries are meant for your
            own reflection only — avoid recording sensitive personal information about other people. You can permanently
            delete all of your data at any time below.
          </p>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          <SignOutButton />
          <DeleteAccountButton />
        </div>
      </Card>
    </div>
  );
}
