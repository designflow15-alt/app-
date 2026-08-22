"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, StickyNote } from "lucide-react";
import { TaskCheck } from "@/components/ui/checkbox-task";
import { Timer } from "@/components/ui/timer";
import { Textarea } from "@/components/ui/form";
import { toggleTask, updateTaskNotes, addTaskTimer } from "@/actions/tasks";
import { formatMinutes, cn } from "@/lib/utils";
import { toast } from "sonner";

const ICONS: Record<string, string> = {
  workout: "🔥",
  reading: "📚",
  business: "💼",
  social: "🗣️",
  grooming: "🧼",
};

const HAS_TIMER = new Set(["workout", "reading", "business"]);

export function DailyTaskRow({
  id,
  category,
  title,
  completed,
  completedAt,
  notes,
  timerSeconds,
}: {
  id: string;
  category: string;
  title: string;
  completed: boolean;
  completedAt: Date | null;
  notes: string | null;
  timerSeconds: number;
}) {
  const [open, setOpen] = useState(false);
  const [isDone, setIsDone] = useState(completed);
  const [noteValue, setNoteValue] = useState(notes ?? "");
  const [seconds, setSeconds] = useState(timerSeconds);
  const [pending, startTransition] = useTransition();

  function onToggle() {
    const next = !isDone;
    setIsDone(next);
    startTransition(async () => {
      try {
        await toggleTask(id, next);
        if (next) toast.success(`${title} complete`);
      } catch {
        setIsDone(!next);
        toast.error("Couldn't save — try again.");
      }
    });
  }

  return (
    <div className="border-b border-ink-100 last:border-0 dark:border-ink-700">
      <div className="flex items-center gap-3 py-3.5">
        <TaskCheck checked={isDone} onToggle={onToggle} disabled={pending} />
        <button className="flex flex-1 items-center justify-between text-left" onClick={() => setOpen((o) => !o)}>
          <div>
            <p className={cn("font-medium", isDone && "text-ink-400 line-through")}>
              <span className="mr-1.5">{ICONS[category]}</span>
              {title}
            </p>
            {completedAt && isDone && (
              <p className="text-xs text-ink-400">Completed {new Date(completedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
            )}
          </div>
          <ChevronDown size={18} className={cn("text-ink-400 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-3 pb-4 pl-10">
              {HAS_TIMER.has(category) && (
                <div>
                  <p className="mb-1.5 text-xs font-medium text-ink-400">
                    Timer {seconds > 0 && `· ${formatMinutes(seconds)} logged`}
                  </p>
                  <Timer
                    onCommit={(s) => {
                      setSeconds((prev) => prev + s);
                      startTransition(() => addTaskTimer(id, s));
                    }}
                  />
                </div>
              )}
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-400">
                  <StickyNote size={13} /> Notes
                </p>
                <Textarea
                  rows={2}
                  value={noteValue}
                  onChange={(e) => setNoteValue(e.target.value)}
                  onBlur={() => startTransition(() => updateTaskNotes(id, noteValue))}
                  placeholder="Add a note…"
                  className="text-sm"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
