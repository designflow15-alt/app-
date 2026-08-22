import type { TaskCategory } from "./program";

export const XP_REWARDS: Record<TaskCategory, number> = {
  workout: 20,
  reading: 10,
  business: 20,
  social: 15,
  grooming: 5,
};

export interface Level {
  level: number;
  name: string;
  minXp: number;
}

export const LEVELS: Level[] = [
  { level: 1, name: "Starter", minXp: 0 },
  { level: 2, name: "Consistent", minXp: 400 },
  { level: 3, name: "Disciplined", minXp: 1200 },
  { level: 4, name: "Confident", minXp: 2400 },
  { level: 5, name: "Strong", minXp: 4000 },
  { level: 6, name: "90-Day Finisher", minXp: 6000 },
];

export function levelForXp(xp: number): Level {
  let current = LEVELS[0];
  for (const l of LEVELS) {
    if (xp >= l.minXp) current = l;
  }
  return current;
}

export function nextLevel(xp: number): Level | null {
  const current = levelForXp(xp);
  const idx = LEVELS.findIndex((l) => l.level === current.level);
  return LEVELS[idx + 1] ?? null;
}

export function xpToNextLevel(xp: number): { current: Level; next: Level | null; progress: number } {
  const current = levelForXp(xp);
  const next = nextLevel(xp);
  if (!next) return { current, next: null, progress: 1 };
  const span = next.minXp - current.minXp;
  const progress = span > 0 ? Math.min(1, (xp - current.minXp) / span) : 1;
  return { current, next, progress };
}
