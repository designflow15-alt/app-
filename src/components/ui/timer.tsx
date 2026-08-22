"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "./button";
import { formatMinutes } from "@/lib/utils";

export function Timer({
  onCommit,
  initialSeconds = 0,
}: {
  onCommit?: (seconds: number) => void;
  initialSeconds?: number;
}) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  return (
    <div className="flex items-center gap-3">
      <span className="min-w-[4.5rem] font-mono text-2xl tabular-nums">{formatMinutes(seconds)}</span>
      <Button
        type="button"
        size="sm"
        variant={running ? "outline" : "primary"}
        onClick={() => setRunning((r) => !r)}
      >
        {running ? <Pause size={16} /> : <Play size={16} />}
        {running ? "Pause" : "Start"}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => {
          setRunning(false);
          onCommit?.(seconds);
          setSeconds(0);
        }}
        disabled={seconds === 0}
      >
        <RotateCcw size={16} />
        Save
      </Button>
    </div>
  );
}
