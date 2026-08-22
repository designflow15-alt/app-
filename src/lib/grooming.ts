export const GROOMING_ITEMS = [
  { key: "shower", label: "Shower" },
  { key: "teeth", label: "Brush teeth" },
  { key: "hair", label: "Hair" },
  { key: "beard", label: "Beard / shave" },
  { key: "face", label: "Face care" },
  { key: "fragrance", label: "Deodorant / fragrance" },
  { key: "clothes", label: "Clean clothes" },
  { key: "shoes", label: "Clean shoes" },
  { key: "nails", label: "Nails checked" },
] as const;

export type GroomingKey = (typeof GROOMING_ITEMS)[number]["key"];

export type GroomingChecklist = Record<GroomingKey, boolean>;

export function emptyChecklist(): GroomingChecklist {
  return Object.fromEntries(GROOMING_ITEMS.map((i) => [i.key, false])) as GroomingChecklist;
}

export function parseChecklist(json: string | null | undefined): GroomingChecklist {
  if (!json) return emptyChecklist();
  try {
    const parsed = JSON.parse(json);
    return { ...emptyChecklist(), ...parsed };
  } catch {
    return emptyChecklist();
  }
}

export const GROOMING_COMPLETE_THRESHOLD = 7; // of 9 items
