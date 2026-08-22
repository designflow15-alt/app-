"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Timer } from "@/components/ui/timer";
import { Input, Label } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { logReadingSession } from "@/actions/reading";

export function ReadingSessionPanel({ bookId }: { bookId: string | null }) {
  const [pages, setPages] = useState("");
  const [pending, startTransition] = useTransition();
  const [minutesLogged, setMinutesLogged] = useState(0);

  function commit(seconds: number) {
    const minutes = Math.max(1, Math.round(seconds / 60));
    startTransition(async () => {
      await logReadingSession(bookId, minutes, Number(pages || 0));
      setMinutesLogged((m) => m + minutes);
      setPages("");
      toast.success(`Logged ${minutes} min of reading`);
    });
  }

  return (
    <div className="space-y-3">
      <div>
        <Label>Reading timer</Label>
        <Timer onCommit={commit} />
      </div>
      <div>
        <Label htmlFor="pages">Pages read this session (optional)</Label>
        <Input id="pages" inputMode="numeric" value={pages} onChange={(e) => setPages(e.target.value)} placeholder="e.g. 12" />
      </div>
      {minutesLogged > 0 && <p className="text-sm text-accent">{minutesLogged} min logged today</p>}
    </div>
  );
}
