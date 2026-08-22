"use client";

import { useState, useTransition } from "react";
import { GROOMING_ITEMS, type GroomingChecklist, GROOMING_COMPLETE_THRESHOLD } from "@/lib/grooming";
import { TaskCheck } from "@/components/ui/checkbox-task";
import { toggleGroomingItem } from "@/actions/grooming";
import { ProgressBar } from "@/components/ui/progress-ring";

export function GroomingChecklistCard({ initial }: { initial: GroomingChecklist }) {
  const [checklist, setChecklist] = useState(initial);
  const [, startTransition] = useTransition();

  const checkedCount = Object.values(checklist).filter(Boolean).length;

  function toggle(key: keyof GroomingChecklist) {
    const next = { ...checklist, [key]: !checklist[key] };
    setChecklist(next);
    startTransition(async () => {
      await toggleGroomingItem(key, next[key]);
    });
  }

  return (
    <div>
      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <span className="font-medium">{checkedCount} / {GROOMING_ITEMS.length} done</span>
          {checkedCount >= GROOMING_COMPLETE_THRESHOLD && <span className="text-accent">Routine complete ✓</span>}
        </div>
        <ProgressBar percent={(checkedCount / GROOMING_ITEMS.length) * 100} />
      </div>
      <div className="space-y-1">
        {GROOMING_ITEMS.map((item) => (
          <label key={item.key} className="flex cursor-pointer items-center gap-3 py-2">
            <TaskCheck checked={checklist[item.key]} onToggle={() => toggle(item.key)} size={24} />
            <span className={checklist[item.key] ? "text-ink-400 line-through" : ""}>{item.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
