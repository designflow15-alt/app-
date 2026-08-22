"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SCENARIOS, npcReply, scoreTranscript, type ScenarioKey, type TranscriptTurn, type CoachFeedback } from "@/lib/conversation-coach";
import { saveCoachSession } from "@/actions/coach-session";
import { Send, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const FEEDBACK_LABELS: { key: keyof CoachFeedback; label: string }[] = [
  { key: "listening", label: "Listening" },
  { key: "questions", label: "Questions" },
  { key: "confidence", label: "Confidence" },
  { key: "flow", label: "Conversation flow" },
  { key: "respect", label: "Respect" },
  { key: "authenticity", label: "Authenticity" },
];

export function PracticeSession() {
  const [scenario, setScenario] = useState<ScenarioKey | null>(null);
  const [transcript, setTranscript] = useState<TranscriptTurn[]>([]);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<CoachFeedback | null>(null);
  const [pending, startTransition] = useTransition();

  function startScenario(key: ScenarioKey) {
    const s = SCENARIOS.find((x) => x.key === key)!;
    setScenario(key);
    setTranscript([{ role: "npc", text: s.opener }]);
    setFeedback(null);
  }

  function send() {
    if (!input.trim() || !scenario) return;
    const userTurn: TranscriptTurn = { role: "user", text: input.trim() };
    const reply = npcReply(scenario, transcript.filter((t) => t.role === "user").length, input.trim());
    const npcTurn: TranscriptTurn = { role: "npc", text: reply };
    setTranscript((t) => [...t, userTurn, npcTurn]);
    setInput("");
  }

  function end() {
    if (!scenario) return;
    const result = scoreTranscript(scenario, transcript);
    setFeedback(result);
    startTransition(() => saveCoachSession(scenario, transcript, result));
  }

  function reset() {
    setScenario(null);
    setTranscript([]);
    setFeedback(null);
  }

  if (!scenario) {
    return (
      <div className="grid gap-2.5 sm:grid-cols-2">
        {SCENARIOS.map((s) => (
          <button
            key={s.key}
            onClick={() => startScenario(s.key)}
            className="rounded-xl border border-ink-100 p-3.5 text-left hover:border-accent dark:border-ink-700"
          >
            <p className="font-medium">{s.label}</p>
            <p className="text-sm text-ink-400">{s.description}</p>
          </button>
        ))}
      </div>
    );
  }

  if (feedback) {
    return (
      <div className="space-y-4">
        <p className="text-sm font-medium">{feedback.summary}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {FEEDBACK_LABELS.map(({ key, label }) => (
            <div key={key} className="rounded-xl bg-ink-50 p-3 text-center dark:bg-ink-800/60">
              <p className="text-xl font-bold">{feedback[key] as number}/5</p>
              <p className="text-xs text-ink-400">{label}</p>
            </div>
          ))}
        </div>
        <p className="rounded-xl bg-ink-50 p-3 text-sm text-ink-500 dark:bg-ink-800/60 dark:text-ink-300">{feedback.overthinking}</p>
        <Button variant="outline" onClick={reset}><RotateCcw size={16} /> Try another scenario</Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="max-h-80 space-y-2 overflow-y-auto rounded-xl bg-ink-50 p-3 dark:bg-ink-800/40">
        {transcript.map((t, i) => (
          <div key={i} className={cn("flex", t.role === "user" ? "justify-end" : "justify-start")}>
            <p className={cn(
              "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm",
              t.role === "user" ? "bg-accent text-white" : "bg-white dark:bg-ink-700"
            )}>
              {t.text}
            </p>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Input value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type your response…" />
        <Button onClick={send}><Send size={16} /></Button>
      </div>
      <div className="flex justify-between">
        <Button variant="ghost" size="sm" onClick={reset}>Cancel</Button>
        <Button variant="outline" size="sm" onClick={end} disabled={transcript.filter((t) => t.role === "user").length < 2} loading={pending}>
          End & get feedback
        </Button>
      </div>
    </div>
  );
}
