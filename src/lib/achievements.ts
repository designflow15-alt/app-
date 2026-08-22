export interface AchievementDef {
  key: string;
  title: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENT_CATALOG: AchievementDef[] = [
  { key: "first_workout", title: "First Workout", description: "Completed your first workout.", icon: "🏆" },
  { key: "streak_7", title: "7-Day Streak", description: "Kept your discipline streak alive for 7 days.", icon: "🔥" },
  { key: "first_book", title: "First Book Finished", description: "Finished your first book.", icon: "📚" },
  { key: "conversations_10", title: "10 Conversations", description: "Logged 10 conversations.", icon: "🗣️" },
  { key: "streak_30", title: "30-Day Streak", description: "30 days of consistent discipline.", icon: "🔥" },
  { key: "first_date", title: "First Date", description: "Logged your first date in the journal.", icon: "❤️" },
  { key: "workouts_50", title: "50 Workouts", description: "Completed 50 workouts.", icon: "💪" },
  { key: "conversations_100", title: "100 Conversations", description: "Logged 100 conversations.", icon: "🎙️" },
  { key: "day_90", title: "90-Day Completion", description: "Completed the full 90-day program.", icon: "🏁" },
];

export function achievementByKey(key: string) {
  return ACHIEVEMENT_CATALOG.find((a) => a.key === key);
}

// Given fresh totals, returns which achievement keys should now be unlocked.
export function achievementsEarned(totals: {
  workoutsCompleted: number;
  disciplineStreak: number;
  booksCompleted: number;
  conversationsLogged: number;
  datesLogged: number;
  currentDay: number;
}): string[] {
  const earned: string[] = [];
  if (totals.workoutsCompleted >= 1) earned.push("first_workout");
  if (totals.workoutsCompleted >= 50) earned.push("workouts_50");
  if (totals.disciplineStreak >= 7) earned.push("streak_7");
  if (totals.disciplineStreak >= 30) earned.push("streak_30");
  if (totals.booksCompleted >= 1) earned.push("first_book");
  if (totals.conversationsLogged >= 10) earned.push("conversations_10");
  if (totals.conversationsLogged >= 100) earned.push("conversations_100");
  if (totals.datesLogged >= 1) earned.push("first_date");
  if (totals.currentDay >= 90) earned.push("day_90");
  return earned;
}
