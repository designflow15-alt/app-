export type Pillar = "fitness" | "business" | "lifestyle";

export const CONTENT_PILLARS: { key: Pillar; label: string }[] = [
  { key: "fitness", label: "Fitness" },
  { key: "business", label: "Business" },
  { key: "lifestyle", label: "Lifestyle" },
];

export const WEEKLY_TARGETS = { posts: 2, stories: 6 };

const IDEAS: Record<Pillar, string[]> = {
  fitness: [
    "Show today's workout.",
    "Share a quick form tip you learned recently.",
    "Post a progress update — no comparison, just your own journey.",
    "Film a 15-second clip of your favorite exercise this week.",
  ],
  business: [
    "Share a behind-the-scenes business moment.",
    "Post a lesson from today's focused work session.",
    "Explain one problem you solved this week.",
    "Share a tool or habit that's improving your output.",
  ],
  lifestyle: [
    "Share something you learned from your book today.",
    "Share a useful lesson from your week.",
    "Post about a small discipline win — no bragging, just honest progress.",
    "Share a moment from a social activity or event.",
  ],
};

export function contentIdea(pillar: Pillar, seed: number): string {
  const pool = IDEAS[pillar];
  return pool[seed % pool.length];
}

export function allContentIdeas(): { pillar: Pillar; idea: string }[] {
  return (Object.keys(IDEAS) as Pillar[]).flatMap((pillar) =>
    IDEAS[pillar].map((idea) => ({ pillar, idea }))
  );
}
