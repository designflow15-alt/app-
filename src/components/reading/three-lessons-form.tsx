"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Textarea, Label } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { addBookNote } from "@/actions/reading";

export function ThreeLessonsForm({ bookId }: { bookId: string }) {
  const [learned, setLearned] = useState("");
  const [surprised, setSurprised] = useState("");
  const [willApply, setWillApply] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await addBookNote(bookId, learned, surprised, willApply);
      setLearned("");
      setSurprised("");
      setWillApply("");
      toast.success("Reflection saved");
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <Label>1. What did I learn?</Label>
        <Textarea rows={2} value={learned} onChange={(e) => setLearned(e.target.value)} />
      </div>
      <div>
        <Label>2. What surprised me?</Label>
        <Textarea rows={2} value={surprised} onChange={(e) => setSurprised(e.target.value)} />
      </div>
      <div>
        <Label>3. What will I apply tomorrow?</Label>
        <Textarea rows={2} value={willApply} onChange={(e) => setWillApply(e.target.value)} />
      </div>
      <Button type="submit" size="sm" loading={pending} disabled={!learned && !surprised && !willApply}>
        Save reflection
      </Button>
    </form>
  );
}
