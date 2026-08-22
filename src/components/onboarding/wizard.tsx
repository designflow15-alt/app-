"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form";
import { OptionCard } from "./option-card";
import { completeOnboarding, type OnboardingInput } from "@/actions/onboarding";
import { toast } from "sonner";

type FormState = Partial<OnboardingInput>;

const TOTAL_STEPS = 13;

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>({});
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof OnboardingInput>(key: K, value: OnboardingInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function next() {
    if (step < TOTAL_STEPS - 1) setStep((s) => s + 1);
    else submit();
  }
  function back() {
    if (step > 0) setStep((s) => s - 1);
  }

  async function submit() {
    setSubmitting(true);
    const result = await completeOnboarding(form as OnboardingInput);
    setSubmitting(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Your 90-day plan is ready.");
    router.push("/home");
    router.refresh();
  }

  const steps: { title: string; subtitle?: string; valid: boolean; content: React.ReactNode }[] = [
    {
      title: "What should we call you?",
      valid: !!form.name?.trim(),
      content: (
        <Input autoFocus value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} placeholder="Your name" />
      ),
    },
    {
      title: "How old are you?",
      valid: !!form.age && form.age >= 13 && form.age <= 100,
      content: (
        <Input type="number" inputMode="numeric" min={13} max={100} value={form.age ?? ""}
          onChange={(e) => set("age", Number(e.target.value) as any)} placeholder="e.g. 27" />
      ),
    },
    {
      title: "What's your main goal for the next 90 days?",
      valid: !!form.mainGoal,
      content: (
        <div className="space-y-2.5">
          {["Get in shape and build discipline", "Build confidence and social skills", "Grow my business or career", "Improve my dating life the healthy way", "All of the above"].map((opt) => (
            <OptionCard key={opt} label={opt} selected={form.mainGoal === opt} onClick={() => set("mainGoal", opt)} />
          ))}
        </div>
      ),
    },
    {
      title: "What's your current fitness level?",
      valid: !!form.fitnessLevel,
      content: (
        <div className="space-y-2.5">
          {(["beginner", "intermediate", "advanced"] as const).map((opt) => (
            <OptionCard key={opt} label={opt[0].toUpperCase() + opt.slice(1)} selected={form.fitnessLevel === opt} onClick={() => set("fitnessLevel", opt)} />
          ))}
        </div>
      ),
    },
    {
      title: "How's your current reading habit?",
      valid: !!form.readingHabit,
      content: (
        <div className="space-y-2.5">
          <OptionCard label="Rarely read" selected={form.readingHabit === "none"} onClick={() => set("readingHabit", "none")} />
          <OptionCard label="Read occasionally" selected={form.readingHabit === "occasional"} onClick={() => set("readingHabit", "occasional")} />
          <OptionCard label="Read regularly" selected={form.readingHabit === "regular"} onClick={() => set("readingHabit", "regular")} />
        </div>
      ),
    },
    {
      title: "What's your work or business goal?",
      subtitle: "One or two sentences is plenty.",
      valid: !!form.workGoal?.trim(),
      content: (
        <Textarea rows={3} value={form.workGoal ?? ""} onChange={(e) => set("workGoal", e.target.value)} placeholder="e.g. Launch my freelance business and land 3 clients" />
      ),
    },
    {
      title: "How would you rate your social confidence?",
      valid: !!form.socialConfidence,
      content: (
        <div className="space-y-2.5">
          <OptionCard label="Low" description="I avoid talking to new people" selected={form.socialConfidence === "low"} onClick={() => set("socialConfidence", "low")} />
          <OptionCard label="Medium" description="I can hold a conversation but it's not easy" selected={form.socialConfidence === "medium"} onClick={() => set("socialConfidence", "medium")} />
          <OptionCard label="High" description="I'm comfortable meeting new people" selected={form.socialConfidence === "high"} onClick={() => set("socialConfidence", "high")} />
        </div>
      ),
    },
    {
      title: "What does healthy dating progress look like for you?",
      subtitle: "90D helps you become someone capable of great relationships — not a shortcut to one.",
      valid: !!form.datingGoal,
      content: (
        <div className="space-y-2.5">
          {["Meet more new people", "Build confidence talking to people I'm interested in", "Go on more dates", "Build a genuine, healthy relationship"].map((opt) => (
            <OptionCard key={opt} label={opt} selected={form.datingGoal === opt} onClick={() => set("datingGoal", opt)} />
          ))}
        </div>
      ),
    },
    {
      title: "What time do you usually wake up?",
      valid: !!form.wakeTime,
      content: <Input type="time" value={form.wakeTime ?? ""} onChange={(e) => set("wakeTime", e.target.value)} />,
    },
    {
      title: "What time do you usually go to sleep?",
      valid: !!form.sleepTime,
      content: <Input type="time" value={form.sleepTime ?? ""} onChange={(e) => set("sleepTime", e.target.value)} />,
    },
    {
      title: "Where will you train?",
      subtitle: "This shapes your weekly workout plan.",
      valid: !!form.workoutLocation && !!form.workoutTime,
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {(["gym", "home", "mma", "running"] as const).map((opt) => (
              <OptionCard key={opt} label={opt[0].toUpperCase() + opt.slice(1)} selected={form.workoutLocation === opt} onClick={() => set("workoutLocation", opt)} />
            ))}
          </div>
          <p className="text-sm font-medium text-ink-500">How much time can you train per session?</p>
          <div className="grid grid-cols-2 gap-2.5">
            {["20-30 min", "30-45 min", "45-60 min", "60+ min"].map((opt) => (
              <OptionCard key={opt} label={opt} selected={form.workoutTime === opt} onClick={() => set("workoutTime", opt)} />
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "How much time can you dedicate to the program each day?",
      valid: !!form.dailyAvailableTime,
      content: (
        <div className="space-y-2.5">
          {["Under 2 hours", "2-4 hours", "4-6 hours", "6+ hours"].map((opt) => (
            <OptionCard key={opt} label={opt} selected={form.dailyAvailableTime === opt} onClick={() => set("dailyAvailableTime", opt)} />
          ))}
        </div>
      ),
    },
    {
      title: "When do you prefer to read?",
      valid: !!form.readingTime,
      content: (
        <div className="space-y-2.5">
          {["Morning", "Afternoon", "Evening", "Before bed"].map((opt) => (
            <OptionCard key={opt} label={opt} selected={form.readingTime === opt} onClick={() => set("readingTime", opt)} />
          ))}
        </div>
      ),
    },
  ];

  const current = steps[step];

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col px-6 py-8">
      <div className="mb-8 flex items-center gap-3">
        {step > 0 && (
          <button onClick={back} className="rounded-full p-2 hover:bg-ink-100 dark:hover:bg-ink-800">
            <ChevronLeft size={20} />
          </button>
        )}
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
          <motion.div
            className="h-full rounded-full bg-accent"
            animate={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <span className="text-xs tabular-nums text-ink-400">{step + 1}/{TOTAL_STEPS}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1"
        >
          <h1 className="mb-1.5 text-2xl font-bold leading-tight">{current.title}</h1>
          {current.subtitle && <p className="mb-6 text-sm text-ink-400">{current.subtitle}</p>}
          {!current.subtitle && <div className="mb-6" />}
          {current.content}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8">
        <Button size="lg" className="w-full" disabled={!current.valid} loading={submitting} onClick={next}>
          {step === TOTAL_STEPS - 1 ? "Generate my 90-day plan" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
