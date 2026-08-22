export interface DatingStage {
  stage: number;
  title: string;
  description: string;
}

export const DATING_STAGES: DatingStage[] = [
  { stage: 1, title: "Meet people", description: "Put yourself in environments where you naturally meet new people." },
  { stage: 2, title: "Build conversation", description: "Practice genuine, curious conversation — no scripts, no games." },
  { stage: 3, title: "Identify mutual interest", description: "Notice real signals of mutual interest instead of chasing." },
  { stage: 4, title: "Ask for a casual meetup", description: "Suggest something low-pressure, clear, and specific." },
  { stage: 5, title: "Go on a date", description: "Show up as yourself. Be present, curious, and respectful." },
  { stage: 6, title: "Evaluate compatibility", description: "Reflect honestly on how you felt and whether values align." },
  { stage: 7, title: "Build a healthy relationship", description: "Prioritize respect, communication, and consistent effort." },
];

export const COMPATIBILITY_SIGNALS = [
  "Mutual interest",
  "Respect",
  "Communication",
  "Similar values",
  "Consistent effort",
  "Emotional compatibility",
];

export const DATING_PRIVACY_WARNING =
  "Only record information you have a legitimate reason to remember. Avoid sensitive personal information about other people.";
