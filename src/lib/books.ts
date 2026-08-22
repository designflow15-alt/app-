export interface SuggestedBook {
  title: string;
  author: string;
  category: string;
}

export const SUGGESTED_BOOKS: SuggestedBook[] = [
  { title: "How to Win Friends and Influence People", author: "Dale Carnegie", category: "Confidence" },
  { title: "How to Talk to Anyone", author: "Leil Lowndes", category: "Communication" },
  { title: "Never Split the Difference", author: "Chris Voss", category: "Negotiation" },
  { title: "Atomic Habits", author: "James Clear", category: "Habits" },
  { title: "The Lean Startup", author: "Eric Ries", category: "Business" },
  { title: "The Psychology of Money", author: "Morgan Housel", category: "Money" },
];

export const READING_TARGET_MINUTES = 30;
