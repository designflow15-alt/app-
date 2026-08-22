export function scoreLabel(score: number): string {
  if (score >= 5) return "Excellent";
  if (score === 4) return "Good";
  if (score === 3) return "Acceptable";
  return "Needs improvement";
}

export function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function roundTo(n: number, digits = 1): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

// "Never Miss Twice" messaging — supportive, never shaming.
export interface MissStatus {
  missedYesterday: boolean;
  missedTwoInARow: boolean;
}

export const RECOVERY_PLAN = [
  { category: "workout", label: "20-minute workout" },
  { category: "reading", label: "10-minute reading" },
  { category: "social", label: "1 social interaction" },
  { category: "business", label: "30-minute focused work" },
  { category: "grooming", label: "Grooming reset" },
] as const;

export function oneMissedDayMessage() {
  return "Yesterday didn't go as planned. That's okay. Get back on track today.";
}
