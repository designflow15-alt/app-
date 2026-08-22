"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CONTENT_PILLARS, contentIdea, type Pillar } from "@/lib/instagram";
import { Shuffle } from "lucide-react";

export function IdeaGenerator() {
  const [pillar, setPillar] = useState<Pillar>("fitness");
  const [seed, setSeed] = useState(0);

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {CONTENT_PILLARS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPillar(p.key)}
            className={`flex-1 rounded-xl border-2 py-2 text-sm font-medium ${pillar === p.key ? "border-accent bg-accent/10" : "border-ink-200 dark:border-ink-700"}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-ink-50 p-4 text-center dark:bg-ink-800/60">
        <p className="font-medium">{contentIdea(pillar, seed)}</p>
      </div>
      <Button variant="outline" size="sm" onClick={() => setSeed((s) => s + 1)}>
        <Shuffle size={15} /> Another idea
      </Button>
    </div>
  );
}
