"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { TaskCheck } from "@/components/ui/checkbox-task";
import { addBusinessTask, toggleBusinessTask } from "@/actions/business";
import { Plus } from "lucide-react";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export function BusinessTaskList({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState("");
  const [pending, startTransition] = useTransition();

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const t = title.trim();
    setTitle("");
    startTransition(async () => {
      await addBusinessTask(t);
      setTasks((prev) => [...prev, { id: `tmp-${Date.now()}`, title: t, completed: false }]);
      toast.success("Task added");
    });
  }

  function toggle(id: string, completed: boolean) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)));
    startTransition(() => toggleBusinessTask(id, completed));
  }

  return (
    <div className="space-y-3">
      <form onSubmit={add} className="flex gap-2">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Follow up with 3 leads" />
        <Button type="submit" loading={pending}><Plus size={16} /></Button>
      </form>
      <ul>
        {tasks.map((t) => (
          <li key={t.id} className="flex items-center gap-3 border-b border-ink-100 py-2.5 last:border-0 dark:border-ink-700">
            <TaskCheck checked={t.completed} onToggle={() => toggle(t.id, !t.completed)} size={22} />
            <span className={t.completed ? "text-ink-400 line-through" : ""}>{t.title}</span>
          </li>
        ))}
        {tasks.length === 0 && <p className="py-2 text-sm text-ink-400">No tasks yet today.</p>}
      </ul>
    </div>
  );
}
