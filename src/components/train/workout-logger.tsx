"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Timer } from "@/components/ui/timer";
import { logSet, completeWorkout } from "@/actions/workouts";
import type { ExercisePrescription } from "@/lib/workouts";
import { Trophy } from "lucide-react";

interface SetRow {
  id: string;
  exercise: string;
  setNumber: number;
  reps: number | null;
  weightKg: number | null;
  isPR: boolean;
}

export function WorkoutLogger({
  workoutId,
  exercises,
  initialSets,
  completed,
  isRecovery,
}: {
  workoutId: string;
  exercises: ExercisePrescription[];
  initialSets: SetRow[];
  completed: boolean;
  isRecovery: boolean;
}) {
  const [sets, setSets] = useState<SetRow[]>(initialSets);
  const [inputs, setInputs] = useState<Record<string, { reps: string; weight: string }>>({});
  const [done, setDone] = useState(completed);
  const [pending, startTransition] = useTransition();

  function updateInput(ex: string, field: "reps" | "weight", value: string) {
    setInputs((prev) => ({ ...prev, [ex]: { ...prev[ex], [field]: value } }));
  }

  function submitSet(ex: string) {
    const reps = Number(inputs[ex]?.reps || 0);
    const weight = inputs[ex]?.weight ? Number(inputs[ex].weight) : null;
    if (!reps) {
      toast.error("Enter reps for this set.");
      return;
    }
    startTransition(async () => {
      const result = await logSet(workoutId, ex, reps, weight);
      setSets((prev) => [
        ...prev,
        { id: `${Date.now()}`, exercise: ex, setNumber: prev.filter((s) => s.exercise === ex).length + 1, reps, weightKg: weight, isPR: result.isPR },
      ]);
      setInputs((prev) => ({ ...prev, [ex]: { reps: "", weight: "" } }));
      if (result.isPR) toast.success(`New PR on ${ex}! 🏆`);
    });
  }

  function finish(durationSec: number) {
    startTransition(async () => {
      await completeWorkout(workoutId, durationSec);
      setDone(true);
      toast.success("Workout complete. Nice work.");
    });
  }

  if (isRecovery) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-ink-400">Recovery day — light movement, mobility, and stretching. No sets to log.</p>
        {!done ? (
          <Button onClick={() => finish(0)} loading={pending}>Mark recovery complete</Button>
        ) : (
          <p className="text-sm font-medium text-accent">Recovery complete ✓</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {exercises.map((ex) => {
        const exSets = sets.filter((s) => s.exercise === ex.name);
        return (
          <div key={ex.name} className="rounded-xl border border-ink-100 p-3 dark:border-ink-700">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-medium">{ex.name}</p>
              <p className="text-xs text-ink-400">{ex.sets} × {ex.reps}</p>
            </div>
            {exSets.length > 0 && (
              <ul className="mb-2 space-y-1 text-sm text-ink-500 dark:text-ink-300">
                {exSets.map((s) => (
                  <li key={s.id} className="flex items-center gap-2">
                    Set {s.setNumber}: {s.reps} reps{s.weightKg ? ` @ ${s.weightKg}kg` : ""}
                    {s.isPR && <Trophy size={13} className="text-accent" />}
                  </li>
                ))}
              </ul>
            )}
            {!done && (
              <div className="flex items-center gap-2">
                <Input placeholder="Reps" inputMode="numeric" className="!h-9 text-sm" value={inputs[ex.name]?.reps ?? ""} onChange={(e) => updateInput(ex.name, "reps", e.target.value)} />
                <Input placeholder="kg (optional)" inputMode="decimal" className="!h-9 text-sm" value={inputs[ex.name]?.weight ?? ""} onChange={(e) => updateInput(ex.name, "weight", e.target.value)} />
                <Button size="sm" onClick={() => submitSet(ex.name)} disabled={pending}>Log</Button>
              </div>
            )}
          </div>
        );
      })}

      {!done ? (
        <div className="space-y-2 border-t border-ink-100 pt-4 dark:border-ink-700">
          <p className="text-xs font-medium text-ink-400">Workout timer</p>
          <Timer onCommit={finish} />
        </div>
      ) : (
        <p className="text-sm font-medium text-accent">Workout complete ✓</p>
      )}
    </div>
  );
}
