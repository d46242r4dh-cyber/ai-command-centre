"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";

const modes = { focus: { label: "Focus", minutes: 25 }, break: { label: "Break", minutes: 5 } };
type Mode = keyof typeof modes;

/** Plays a short soft tone when the timer finishes. */
function chime() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.2);
  } catch {
    /* sound isn't essential */
  }
}

/** A focus timer: 25 minutes of work, then a 5 minute break. */
export function FocusTimer() {
  const [mode, setMode] = useState<Mode>("focus");
  const [left, setLeft] = useState(modes.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.round(((endAt.current ?? 0) - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        setRunning(false);
        chime();
        const next: Mode = mode === "focus" ? "break" : "focus";
        setMode(next);
        setLeft(modes[next].minutes * 60);
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only restart when start/pause changes
  }, [running]);

  // Show the countdown in the browser tab while it runs
  useEffect(() => {
    if (!running) return;
    const prev = document.title;
    document.title = `${fmt(left)} · ${modes[mode].label}`;
    return () => {
      document.title = prev;
    };
  }, [left, running, mode]);

  const total = modes[mode].minutes * 60;
  const pct = 1 - left / total;

  function switchMode(m: Mode) {
    setRunning(false);
    setMode(m);
    setLeft(modes[m].minutes * 60);
  }

  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[15px] font-semibold tracking-tight">Focus timer</h2>
        <div className="flex rounded-lg bg-raised p-0.5 text-xs" role="tablist" aria-label="Timer mode">
          {(Object.keys(modes) as Mode[]).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => switchMode(m)}
              className={cn("rounded-md px-2.5 py-1 transition-colors", mode === m ? "bg-surface font-medium text-ink shadow-sm" : "text-muted hover:text-ink")}
            >
              {modes[m].label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-5">
        <p className="tabular font-display text-[44px] leading-none font-semibold tracking-tight" aria-live="off">
          {fmt(left)}
        </p>
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => switchMode(mode)} aria-label="Reset timer">
            <RotateCcw size={16} />
          </Button>
          <Button variant="primary" size="icon" className="h-10 w-10" onClick={() => setRunning(!running)} aria-label={running ? "Pause timer" : "Start timer"}>
            {running ? <Pause size={17} /> : <Play size={17} />}
          </Button>
        </div>
      </div>
      {/* Twenty-five ticks that light up as time passes */}
      <div className="mt-4 flex gap-[3px]" aria-hidden>
        {Array.from({ length: 25 }, (_, i) => (
          <span key={i} className={cn("h-2 flex-1 rounded-full transition-colors", i < Math.round(pct * 25) ? (mode === "focus" ? "bg-accent" : "bg-good") : "bg-raised")} />
        ))}
      </div>
    </Panel>
  );
}

function fmt(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
