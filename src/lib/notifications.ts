export interface NotificationPrefs {
  morning: { enabled: boolean; time: string };
  workout: { enabled: boolean; time: string };
  reading: { enabled: boolean; time: string };
  social: { enabled: boolean; time: string };
  night: { enabled: boolean; time: string };
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  morning: { enabled: true, time: "07:00" },
  workout: { enabled: true, time: "17:00" },
  reading: { enabled: true, time: "20:00" },
  social: { enabled: true, time: "12:00" },
  night: { enabled: true, time: "21:30" },
};

export const NOTIFICATION_COPY: Record<keyof NotificationPrefs, { label: string; sample: (day: number) => string }> = {
  morning: { label: "Morning kickoff", sample: (day) => `Your Day ${day} mission starts now.` },
  workout: { label: "Workout reminder", sample: () => "Time to train." },
  reading: { label: "Reading reminder", sample: () => "30 minutes. One page at a time." },
  social: { label: "Social reminder", sample: () => "Talk to someone new today." },
  night: { label: "Night review", sample: () => "Complete your daily review." },
};

export function parseNotificationPrefs(json: string | null | undefined): NotificationPrefs {
  if (!json) return DEFAULT_NOTIFICATION_PREFS;
  try {
    return { ...DEFAULT_NOTIFICATION_PREFS, ...JSON.parse(json) };
  } catch {
    return DEFAULT_NOTIFICATION_PREFS;
  }
}
