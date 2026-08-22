"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input, Label } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-ring";
import { logRevenue, setRevenueGoal } from "@/actions/business";

export function RevenuePanel({ totalRevenue, goal }: { totalRevenue: number; goal: number | null }) {
  const [revenue, setRevenue] = useState("");
  const [leads, setLeads] = useState("");
  const [clients, setClients] = useState("");
  const [goalInput, setGoalInput] = useState(goal?.toString() ?? "");
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await logRevenue({
        revenue: revenue ? Number(revenue) : undefined,
        leads: leads ? Number(leads) : undefined,
        clients: clients ? Number(clients) : undefined,
      });
      setRevenue(""); setLeads(""); setClients("");
      toast.success("Logged");
    });
  }

  return (
    <div className="space-y-4">
      {goal ? (
        <div>
          <div className="mb-1.5 flex justify-between text-sm">
            <span>${totalRevenue.toLocaleString()} of ${goal.toLocaleString()} goal</span>
            <span className="text-ink-400">{Math.round((totalRevenue / goal) * 100)}%</span>
          </div>
          <ProgressBar percent={(totalRevenue / goal) * 100} />
        </div>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => { e.preventDefault(); if (goalInput) startTransition(() => setRevenueGoal(Number(goalInput))); }}
        >
          <Input value={goalInput} onChange={(e) => setGoalInput(e.target.value)} placeholder="Set a revenue goal ($)" inputMode="numeric" />
          <Button type="submit" size="sm" loading={pending}>Set</Button>
        </form>
      )}

      <form onSubmit={submit} className="grid grid-cols-3 gap-2">
        <div>
          <Label htmlFor="revenue">Revenue ($)</Label>
          <Input id="revenue" inputMode="decimal" value={revenue} onChange={(e) => setRevenue(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="leads">Leads</Label>
          <Input id="leads" inputMode="numeric" value={leads} onChange={(e) => setLeads(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="clients">Clients</Label>
          <Input id="clients" inputMode="numeric" value={clients} onChange={(e) => setClients(e.target.value)} />
        </div>
        <Button type="submit" size="sm" className="col-span-3" loading={pending}>Log update</Button>
      </form>
    </div>
  );
}
