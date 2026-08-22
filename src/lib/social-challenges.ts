// Progressively harder daily conversation challenges. The list repeats and
// escalates every 7-day block so the program never runs out of days.

const BASE_CHALLENGES = [
  "Say hello to 2 people.",
  "Ask someone an open-ended question.",
  "Have a 3-minute conversation.",
  "Give someone a genuine compliment.",
  "Talk to someone new in a social environment.",
  "Tell a short story.",
  "Reflect on your conversations this week.",
];

const PHASE2_ADDONS = [
  "Start a conversation with someone you don't know at an event.",
  "Practice active listening — ask 3 follow-up questions in one conversation.",
  "Introduce two people you know to each other.",
  "Have a conversation lasting 10+ minutes.",
  "Attend a social activity and talk to at least 3 new people.",
  "Share something personal (appropriately) to build rapport.",
  "Reflect: which conversations felt most natural this week?",
];

const PHASE3_ADDONS = [
  "Ask someone about their values or what matters to them.",
  "Practice comfortable silence — don't rush to fill every pause.",
  "Have a conversation about a topic you disagree on, respectfully.",
  "Express genuine appreciation for someone specific.",
  "Set a small, respectful boundary in a conversation.",
  "Have a deeper conversation with someone you're interested in dating.",
  "Reflect: what does emotional compatibility look like for you?",
];

export function socialChallengeForDay(day: number): string {
  const clamped = Math.min(Math.max(day, 1), 90);
  const pool = clamped <= 30 ? BASE_CHALLENGES : clamped <= 60 ? PHASE2_ADDONS : PHASE3_ADDONS;
  const idx = (clamped - 1) % 7;
  return pool[idx];
}
