import { requireOnboardedUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { DATING_STAGES, COMPATIBILITY_SIGNALS } from "@/lib/dating";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DateEntryForm } from "@/components/dating/date-entry-form";
import { CheckCircle2 } from "lucide-react";

export default async function DatingPage() {
  const user = await requireOnboardedUser();
  const entries = await prisma.dateEntry.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });

  return (
    <div className="animate-fade-in space-y-5">
      <h1 className="text-2xl font-bold">Dating</h1>
      <p className="-mt-3 text-sm text-ink-400">
        90D isn't about "winning" anyone. It's about becoming healthier, more confident, and capable of a genuine relationship.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>The 7 stages</CardTitle>
        </CardHeader>
        <ol className="space-y-3">
          {DATING_STAGES.map((s) => (
            <li key={s.stage} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent">{s.stage}</span>
              <div>
                <p className="font-medium">{s.title}</p>
                <p className="text-sm text-ink-400">{s.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What to look for</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-2 gap-2">
          {COMPATIBILITY_SIGNALS.map((s) => (
            <div key={s} className="flex items-center gap-2 text-sm">
              <CheckCircle2 size={15} className="text-accent" /> {s}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Date journal</CardTitle>
        </CardHeader>
        <DateEntryForm />
      </Card>

      {entries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Past entries</CardTitle>
          </CardHeader>
          <ul className="space-y-3 divide-y divide-ink-100 dark:divide-ink-700">
            {entries.map((e) => (
              <li key={e.id} className="pt-3 first:pt-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{e.personInitials || "Anonymous"} · {e.location || "—"}</span>
                  <span className="text-xs text-ink-400">Day {e.day}</span>
                </div>
                {e.whatWeTalkedAbout && <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{e.whatWeTalkedAbout}</p>}
                <div className="mt-1 flex items-center gap-3 text-xs text-ink-400">
                  <span className="capitalize">{e.stage}</span>
                  {e.compatibilityScore && <span>Compatibility {e.compatibilityScore}/5</span>}
                  {e.nextStep && <span>Next: {e.nextStep}</span>}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
