"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Textarea, Label } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { submitWeeklyReview } from "@/actions/weekly-review";

export function ReviewForm({ weekNumber, startDay, endDay }: { weekNumber: number; startDay: number; endDay: number }) {
  const [whatImproved, setWhatImproved] = useState("");
  const [nextWeekChange, setNextWeekChange] = useState("");
  const [pending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await submitWeeklyReview({ weekNumber, startDay, endDay, whatImproved, nextWeekChange });
      setSubmitted(true);
      toast.success("Weekly review saved");
    });
  }

  if (submitted) return <p className="text-sm font-medium text-accent">This week's review is saved below. See you next Sunday.</p>;

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <Label>Personal — what improved this week?</Label>
        <Textarea rows={2} value={whatImproved} onChange={(e) => setWhatImproved(e.target.value)} />
      </div>
      <div>
        <Label>Next week — what will you change?</Label>
        <Textarea rows={2} value={nextWeekChange} onChange={(e) => setNextWeekChange(e.target.value)} />
      </div>
      <Button type="submit" loading={pending} className="w-full">Generate weekly report</Button>
    </form>
  );
}
