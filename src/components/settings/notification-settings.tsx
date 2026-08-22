"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { NOTIFICATION_COPY, type NotificationPrefs } from "@/lib/notifications";
import { updateNotificationPrefs } from "@/actions/settings";

export function NotificationSettings({ initial, day }: { initial: NotificationPrefs; day: number }) {
  const [prefs, setPrefs] = useState(initial);
  const [pending, startTransition] = useTransition();

  function update<K extends keyof NotificationPrefs>(key: K, patch: Partial<NotificationPrefs[K]>) {
    setPrefs((p) => ({ ...p, [key]: { ...p[key], ...patch } }));
  }

  function save() {
    startTransition(async () => {
      await updateNotificationPrefs(prefs);
      toast.success("Notification preferences saved");
    });
  }

  return (
    <div className="space-y-4">
      {(Object.keys(prefs) as (keyof NotificationPrefs)[]).map((key) => (
        <div key={key} className="flex items-center justify-between gap-3 border-b border-ink-100 pb-3 last:border-0 dark:border-ink-700">
          <div className="flex-1">
            <p className="text-sm font-medium">{NOTIFICATION_COPY[key].label}</p>
            <p className="text-xs italic text-ink-400">"{NOTIFICATION_COPY[key].sample(day)}"</p>
          </div>
          <Input
            type="time"
            value={prefs[key].time}
            onChange={(e) => update(key, { time: e.target.value })}
            className="!h-9 w-28 text-sm"
            disabled={!prefs[key].enabled}
          />
          <button
            type="button"
            role="switch"
            aria-checked={prefs[key].enabled}
            onClick={() => update(key, { enabled: !prefs[key].enabled })}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${prefs[key].enabled ? "bg-accent" : "bg-ink-200 dark:bg-ink-700"}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${prefs[key].enabled ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>
      ))}
      <Button size="sm" onClick={save} loading={pending}>Save preferences</Button>
    </div>
  );
}
