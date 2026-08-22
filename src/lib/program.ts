// Core 90-day program definition: phases, daily task categories, and
// helpers for converting a user's start date into "program day" math.

export const PROGRAM_LENGTH = 90;

export type TaskCategory = "workout" | "reading" | "business" | "social" | "grooming";

export const TASK_CATEGORIES: { key: TaskCategory; label: string; icon: string }[] = [
  { key: "workout", label: "Workout", icon: "🔥" },
  { key: "reading", label: "Read 30 minutes", icon: "📚" },
  { key: "business", label: "Work 3 focused hours", icon: "💼" },
  { key: "social", label: "Talk to 2 new people", icon: "🗣️" },
  { key: "grooming", label: "Grooming", icon: "🧼" },
];

export interface Phase {
  number: 1 | 2 | 3;
  name: string;
  title: string;
  startDay: number;
  endDay: number;
  focus: string[];
  dailyTargets: string[];
}

export const PHASES: Phase[] = [
  {
    number: 1,
    name: "Phase 1",
    title: "Build Yourself",
    startDay: 1,
    endDay: 30,
    focus: [
      "Fitness",
      "Grooming",
      "Confidence",
      "Reading",
      "Basic social interaction",
      "Instagram cleanup",
      "Daily discipline",
    ],
    dailyTargets: [
      "Workout",
      "Read 30 minutes",
      "Work 3 hours",
      "Talk to 2 people",
      "Grooming",
    ],
  },
  {
    number: 2,
    name: "Phase 2",
    title: "Expand Your Social Life",
    startDay: 31,
    endDay: 60,
    focus: [
      "Social confidence",
      "Conversation skills",
      "Meeting new people",
      "Instagram",
      "Events",
      "Friends",
      "Dating opportunities",
    ],
    dailyTargets: [
      "3 conversations / day",
      "2-3 social activities / week",
      "1-2 potential dates / month",
      "Continue fitness and reading",
    ],
  },
  {
    number: 3,
    name: "Phase 3",
    title: "Connection & Relationships",
    startDay: 61,
    endDay: 90,
    focus: [
      "Better conversations",
      "Dating",
      "Compatibility",
      "Emotional intelligence",
      "Communication",
      "Boundaries",
      "Confidence",
    ],
    dailyTargets: [
      "Look for mutual interest",
      "Respect",
      "Communication",
      "Similar values",
      "Consistent effort",
      "Emotional compatibility",
    ],
  },
];

export function phaseForDay(day: number): Phase {
  const clamped = Math.min(Math.max(day, 1), PROGRAM_LENGTH);
  return PHASES.find((p) => clamped >= p.startDay && clamped <= p.endDay) ?? PHASES[2];
}

export function socialTargetForDay(day: number): number {
  // Phase 1: 2/day, Phase 2 & 3: 3/day
  return day <= 30 ? 2 : 3;
}

// Program day is 1-indexed, based on calendar days since startDate (never exceeds 90).
export function currentProgramDay(startDate: Date, now: Date = new Date()): number {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today.getTime() - start.getTime()) / 86_400_000);
  return Math.min(Math.max(diffDays + 1, 1), PROGRAM_LENGTH);
}

export function dateForDay(startDate: Date, day: number): Date {
  const d = new Date(startDate);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + (day - 1));
  return d;
}

export function progressPercent(day: number): number {
  return Math.round((day / PROGRAM_LENGTH) * 100);
}
