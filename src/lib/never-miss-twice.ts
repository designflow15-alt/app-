export interface DayScoreLite {
  day: number;
  score: number;
}

const MISS_THRESHOLD = 3; // below "Acceptable" counts as a miss

export interface MissStatus {
  missedYesterday: boolean;
  missedTwoInARow: boolean;
}

export function computeMissStatus(scores: DayScoreLite[], currentDay: number): MissStatus {
  const byDay = new Map(scores.map((s) => [s.day, s.score]));
  const yesterday = byDay.get(currentDay - 1);
  const twoDaysAgo = byDay.get(currentDay - 2);

  // Only flag once the program has enough history, and only for days that
  // actually happened (score present means the day was visited/tracked).
  const missedYesterday = currentDay > 1 && yesterday !== undefined && yesterday < MISS_THRESHOLD;
  const missedTwoInARow =
    currentDay > 2 &&
    yesterday !== undefined &&
    twoDaysAgo !== undefined &&
    yesterday < MISS_THRESHOLD &&
    twoDaysAgo < MISS_THRESHOLD;

  return { missedYesterday, missedTwoInARow };
}
