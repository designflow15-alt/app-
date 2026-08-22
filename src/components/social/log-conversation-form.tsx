"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input, Textarea, Label } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { logConversation } from "@/actions/social";

export function LogConversationForm({ target }: { target: number }) {
  const [isNewPerson, setIsNewPerson] = useState(true);
  const [context, setContext] = useState("");
  const [confidence, setConfidence] = useState(3);
  const [notes, setNotes] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const { todayCount } = await logConversation({ isNewPerson, context, confidenceRating: confidence, notes });
      setContext("");
      setNotes("");
      toast.success(todayCount >= target ? "Social mission complete! 🗣️" : `Logged. ${todayCount}/${target} today.`);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex gap-2">
        <button type="button" onClick={() => setIsNewPerson(true)}
          className={`flex-1 rounded-xl border-2 py-2 text-sm font-medium ${isNewPerson ? "border-accent bg-accent/10" : "border-ink-200 dark:border-ink-700"}`}>
          New person
        </button>
        <button type="button" onClick={() => setIsNewPerson(false)}
          className={`flex-1 rounded-xl border-2 py-2 text-sm font-medium ${!isNewPerson ? "border-accent bg-accent/10" : "border-ink-200 dark:border-ink-700"}`}>
          Someone I know
        </button>
      </div>
      <div>
        <Label htmlFor="context">Where / context (optional)</Label>
        <Input id="context" value={context} onChange={(e) => setContext(e.target.value)} placeholder="e.g. gym, coffee shop, work" />
      </div>
      <div>
        <Label>Confidence during this conversation: {confidence}/5</Label>
        <input type="range" min={1} max={5} value={confidence} onChange={(e) => setConfidence(Number(e.target.value))} className="w-full accent-accent" />
      </div>
      <div>
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <Button type="submit" loading={pending} className="w-full">Log conversation</Button>
    </form>
  );
}
