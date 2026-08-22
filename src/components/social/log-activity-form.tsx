"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input, Label } from "@/components/ui/form";
import { Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { logSocialActivity } from "@/actions/social";

export function LogActivityForm() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("event");
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    startTransition(async () => {
      await logSocialActivity({ title, type });
      setTitle("");
      toast.success("Activity logged");
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Friend's birthday party" className="flex-1" />
      <Select value={type} onChange={(e) => setType(e.target.value)} className="sm:w-40">
        <option value="event">Event</option>
        <option value="meetup">Meetup</option>
        <option value="party">Party</option>
        <option value="networking">Networking</option>
        <option value="other">Other</option>
      </Select>
      <Button type="submit" loading={pending}>Add</Button>
    </form>
  );
}
