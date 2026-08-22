// Heuristic "AI Coach" — honest, supportive, practical. No external LLM
// call; this analyzes the user's own recent data and produces a concise,
// specific recommendation, the same shape a human coach would give.

export interface CoachInput {
  last7: { workoutDone: boolean; readingDone: boolean; businessDone: boolean; socialDone: boolean; groomingDone: boolean }[];
  disciplineStreak: number;
  missedYesterday: boolean;
}

const LABELS: Record<string, string> = {
  workoutDone: "workout",
  readingDone: "reading",
  businessDone: "business",
  socialDone: "social",
  groomingDone: "grooming",
};

export function generateCoachMessage(input: CoachInput): string {
  const { last7, disciplineStreak, missedYesterday } = input;
  if (last7.length === 0) {
    return "No data yet — complete today's missions and I'll start tracking your patterns.";
  }

  const rates: Record<string, number> = {};
  for (const key of Object.keys(LABELS)) {
    const done = last7.filter((d) => (d as any)[key]).length;
    rates[key] = done / last7.length;
  }

  const sorted = Object.entries(rates).sort((a, b) => b[1] - a[1]);
  const strongest = sorted.filter(([, r]) => r >= 0.8).map(([k]) => LABELS[k]);
  const weakest = sorted.filter(([, r]) => r <= 0.5);

  const parts: string[] = [];

  if (strongest.length > 0) {
    parts.push(`Your ${strongest.slice(0, 2).join(" and ")} consistency is strong.`);
  }

  if (weakest.length > 0) {
    const [key, rate] = weakest[weakest.length - 1];
    const days = Math.round((1 - rate) * last7.length);
    parts.push(`Your ${LABELS[key]} score has dropped for ${days} of the last ${last7.length} days.`);
    parts.push(`Tomorrow, focus on just one ${LABELS[key]} action to rebuild momentum.`);
  } else if (strongest.length === Object.keys(LABELS).length) {
    parts.push("Every category is on track this week — keep the routine simple and repeat it.");
  }

  if (missedYesterday && parts.length < 2) {
    parts.push("Yesterday slipped — that's normal. Don't miss two days in a row.");
  }

  if (disciplineStreak >= 7 && !parts.some((p) => p.includes("streak"))) {
    parts.push(`Your discipline streak is at ${disciplineStreak} days — protect it today.`);
  }

  return parts.slice(0, 3).join(" ");
}
