"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Timer } from "@/components/ui/timer";
import { logFocusSession } from "@/actions/business";

export function FocusTimerCard() {
  const [, startTransition] = useTransition();
  return (
    <Timer
      onCommit={(seconds) => {
        const minutes = Math.max(1, Math.round(seconds / 60));
        startTransition(async () => {
          await logFocusSession(minutes);
          toast.success(`Logged ${minutes} min of focused work`);
        });
      }}
    />
  );
}
