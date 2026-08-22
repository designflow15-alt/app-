// Lightweight rule-based conversation-practice engine. This intentionally
// does not teach or simulate pickup/manipulation tactics — the "other
// person" responds naturally and disengages from pushy or disrespectful
// input, the same way a real person would.

export type ScenarioKey =
  | "small_talk"
  | "new_person"
  | "friend"
  | "dating"
  | "first_date"
  | "networking"
  | "difficult";

export interface Scenario {
  key: ScenarioKey;
  label: string;
  description: string;
  opener: string;
}

export const SCENARIOS: Scenario[] = [
  { key: "small_talk", label: "Small talk", description: "Practice easy, low-stakes conversation.", opener: "Hey, crazy weather today, right?" },
  { key: "new_person", label: "New person", description: "You've just met someone at a shared event.", opener: "Hi, I don't think we've met — I'm Alex." },
  { key: "friend", label: "Friend", description: "Catching up with a friend.", opener: "Hey! It's been a while — what's new with you?" },
  { key: "dating", label: "Dating", description: "Early conversation with someone you're interested in.", opener: "Hey! I saw you're into hiking too — any favorite trails?" },
  { key: "first_date", label: "First date", description: "You're on a first date.", opener: "Thanks for meeting up — this place looks great. How was your day?" },
  { key: "networking", label: "Business networking", description: "Meeting someone professionally.", opener: "Hi, I don't think we've connected yet — what brings you here?" },
  { key: "difficult", label: "Difficult conversation", description: "Navigating a disagreement respectfully.", opener: "Hey, I wanted to talk about something that's been on my mind." },
];

export interface TranscriptTurn {
  role: "user" | "npc";
  text: string;
}

const OPEN_ENDED = /(what|how|why|tell me|favorite|feel|think)/i;
const RED_FLAGS = /(you owe me|come on|whatever|just do it|you have to|ignore that|forget what you said)/i;
const CLOSED_ACK = ["That's interesting.", "I see.", "Fair enough.", "Got it."];

const FOLLOW_UPS: Record<ScenarioKey, string[]> = {
  small_talk: ["Yeah, it's been unpredictable. Are you from around here?", "Totally. What have you been up to today?"],
  new_person: ["Nice to meet you, Alex. What brings you here today?", "Good to meet you! Do you know many people here?"],
  friend: ["Same old, honestly. Work's been busy. What about you?", "Good, just settling into a new routine. You?"],
  dating: ["A few, actually — I try to get out most weekends. Do you hike a lot?", "I love the trails outside the city. What got you into hiking?"],
  first_date: ["It was good, thanks for asking! Kept me busy. How about yours?", "Pretty relaxed, actually. This place has a nice atmosphere."],
  networking: ["I'm here for the talks on product design, mostly. You?", "Just exploring what's new in the industry. What do you do?"],
  difficult: ["Okay, I'm listening. What's going on?", "Sure, go ahead — I want to understand your perspective."],
};

export function npcReply(scenario: ScenarioKey, turnIndex: number, userText: string): string {
  if (RED_FLAGS.test(userText)) {
    return "...I'm not really comfortable with that. Let's talk about something else.";
  }
  const pool = FOLLOW_UPS[scenario];
  if (OPEN_ENDED.test(userText)) {
    return pool[turnIndex % pool.length];
  }
  return `${CLOSED_ACK[turnIndex % CLOSED_ACK.length]} ${pool[turnIndex % pool.length]}`;
}

export interface CoachFeedback {
  listening: number; // 1-5
  questions: number; // 1-5
  confidence: number; // 1-5
  flow: number; // 1-5
  overthinking: string;
  respect: number; // 1-5
  authenticity: number; // 1-5
  summary: string;
}

export function scoreTranscript(scenario: ScenarioKey, transcript: TranscriptTurn[]): CoachFeedback {
  const userTurns = transcript.filter((t) => t.role === "user");
  const questionCount = userTurns.filter((t) => t.text.includes("?")).length;
  const openEndedCount = userTurns.filter((t) => OPEN_ENDED.test(t.text)).length;
  const redFlagCount = userTurns.filter((t) => RED_FLAGS.test(t.text)).length;
  const avgLength = userTurns.length
    ? userTurns.reduce((sum, t) => sum + t.text.length, 0) / userTurns.length
    : 0;

  const questions = Math.min(5, 1 + questionCount);
  const listening = Math.min(5, 2 + openEndedCount);
  const respect = redFlagCount > 0 ? Math.max(1, 3 - redFlagCount) : 5;
  const confidence = userTurns.length >= 4 ? 4 : Math.max(2, userTurns.length);
  const flow = Math.min(5, Math.round((questions + listening) / 2));
  const authenticity = avgLength > 15 && avgLength < 220 ? 5 : avgLength <= 15 ? 3 : 4;
  const overthinking =
    avgLength > 220
      ? "Your messages ran long — in real conversation, shorter and more natural beats over-explaining."
      : "Good pacing — you didn't over-explain or overthink your responses.";

  const summary =
    redFlagCount > 0
      ? "Watch how the other person responds when a conversation feels pushy — respect their reaction and adjust."
      : questions >= 4
        ? "Strong use of open-ended questions kept the conversation flowing naturally."
        : "Try asking more open-ended questions to keep the conversation going both ways.";

  return { listening, questions, confidence, flow, overthinking, respect, authenticity, summary };
}
