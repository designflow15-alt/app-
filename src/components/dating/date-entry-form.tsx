"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input, Textarea, Label, Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { addDateEntry } from "@/actions/dating";
import { DATING_PRIVACY_WARNING } from "@/lib/dating";
import { ShieldAlert } from "lucide-react";

export function DateEntryForm() {
  const [form, setForm] = useState({
    personInitials: "", location: "", whatWeTalkedAbout: "", howIFelt: "", whatILiked: "",
    compatibilityScore: 3, stage: "date", nextStep: "",
  });
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await addDateEntry(form);
      setForm({ personInitials: "", location: "", whatWeTalkedAbout: "", howIFelt: "", whatILiked: "", compatibilityScore: 3, stage: "date", nextStep: "" });
      toast.success("Journal entry saved");
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-start gap-2 rounded-xl bg-ink-50 p-3 text-xs text-ink-500 dark:bg-ink-800/60 dark:text-ink-300">
        <ShieldAlert size={16} className="mt-0.5 shrink-0 text-accent" />
        <span>{DATING_PRIVACY_WARNING}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="initials">Initials only</Label>
          <Input id="initials" maxLength={6} value={form.personInitials} onChange={(e) => setForm({ ...form, personInitials: e.target.value })} placeholder="e.g. J.M." />
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. coffee shop" />
        </div>
      </div>
      <div>
        <Label htmlFor="stage">Stage</Label>
        <Select id="stage" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
          <option value="meetup">Casual meetup</option>
          <option value="date">Date</option>
          <option value="ongoing">Ongoing / seeing each other</option>
        </Select>
      </div>
      <div>
        <Label htmlFor="talked">What we talked about</Label>
        <Textarea id="talked" rows={2} value={form.whatWeTalkedAbout} onChange={(e) => setForm({ ...form, whatWeTalkedAbout: e.target.value })} />
      </div>
      <div>
        <Label htmlFor="felt">How I felt</Label>
        <Textarea id="felt" rows={2} value={form.howIFelt} onChange={(e) => setForm({ ...form, howIFelt: e.target.value })} />
      </div>
      <div>
        <Label htmlFor="liked">What I liked</Label>
        <Textarea id="liked" rows={2} value={form.whatILiked} onChange={(e) => setForm({ ...form, whatILiked: e.target.value })} />
      </div>
      <div>
        <Label>Compatibility: {form.compatibilityScore}/5</Label>
        <input type="range" min={1} max={5} value={form.compatibilityScore} onChange={(e) => setForm({ ...form, compatibilityScore: Number(e.target.value) })} className="w-full accent-accent" />
      </div>
      <div>
        <Label htmlFor="next">Next step</Label>
        <Input id="next" value={form.nextStep} onChange={(e) => setForm({ ...form, nextStep: e.target.value })} placeholder="e.g. Plan a second date" />
      </div>
      <Button type="submit" className="w-full" loading={pending}>Save entry</Button>
    </form>
  );
}
