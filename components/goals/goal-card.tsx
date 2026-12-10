"use client";

import { useState } from "react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { Plus, Trash2, X } from "lucide-react";
import type { Goal } from "@/lib/types";
import { useShallow } from "zustand/react/shallow";
import { useStore } from "@/lib/store";
import { cn, goalProgress } from "@/lib/utils";
import { Panel } from "@/components/ui/panel";
import { ProgressRing } from "@/components/ui/progress";
import { Checkbox } from "@/components/tasks/checkbox";

function timeLeft(target?: string) {
  if (!target) return null;
  const days = differenceInCalendarDays(parseISO(target), new Date());
  if (days < 0) return { text: `${Math.abs(days)} days past target`, late: true };
  if (days === 0) return { text: "Target is today", late: false };
  return { text: `${days} ${days === 1 ? "day" : "days"} left · ${format(parseISO(target), "d MMM yyyy")}`, late: false };
}

export function GoalCard({ goal }: { goal: Goal }) {
  const toggleMilestone = useStore((s) => s.toggleMilestone);
  const addMilestone = useStore((s) => s.addMilestone);
  const deleteMilestone = useStore((s) => s.deleteMilestone);
  const deleteGoal = useStore((s) => s.deleteGoal);
  // useShallow stops the page re-drawing forever when the list is rebuilt
  const linkedTasks = useStore(useShallow((s) => s.tasks.filter((t) => t.goalId === goal.id)));
  const [draft, setDraft] = useState("");
  const [showAll, setShowAll] = useState(false);

  const progress = goalProgress(goal);
  const left = timeLeft(goal.targetDate);
  const done = goal.milestones.filter((m) => m.done).length;
  const shown = showAll ? goal.milestones : goal.milestones.slice(0, 5);
  const openTasks = linkedTasks.filter((t) => !t.done).length;

  return (
    <Panel className="flex flex-col p-5">
      <div className="flex items-start gap-4">
        <ProgressRing value={progress} size={64} stroke={6} />
        <div className="min-w-0 flex-1">
          <span className="text-xs font-medium text-accent-text">{goal.category}</span>
          <h3 className="mt-0.5 font-display text-lg leading-snug font-semibold tracking-tight">{goal.title}</h3>
          {goal.description && <p className="mt-1 text-sm text-muted">{goal.description}</p>}
        </div>
        <button
          onClick={() => confirm(`Delete the goal "${goal.title}"?`) && deleteGoal(goal.id)}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-faint hover:bg-raised hover:text-bad"
          aria-label={`Delete goal "${goal.title}"`}
        >
          <Trash2 size={15} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="tabular">
          {done} of {goal.milestones.length} milestones
        </span>
        {left && <span className={cn(left.late && "text-bad")}>{left.text}</span>}
        {linkedTasks.length > 0 && <span>{openTasks} open {openTasks === 1 ? "task" : "tasks"} linked</span>}
      </div>

      <ul className="mt-3 -mx-2 flex-1">
        {shown.map((m) => (
          <li key={m.id} className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-raised/70">
            <Checkbox checked={m.done} onChange={() => toggleMilestone(goal.id, m.id)} label={`Mark milestone "${m.title}" as ${m.done ? "not done" : "done"}`} />
            <span className={cn("flex-1 text-sm", m.done ? "text-faint line-through" : "text-ink")}>{m.title}</span>
            <button
              onClick={() => deleteMilestone(goal.id, m.id)}
              className="grid h-6 w-6 place-items-center rounded text-faint opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:text-bad"
              aria-label={`Remove milestone "${m.title}"`}
            >
              <X size={13} />
            </button>
          </li>
        ))}
      </ul>
      {goal.milestones.length > 5 && (
        <button onClick={() => setShowAll(!showAll)} className="mt-1 self-start text-xs text-muted hover:text-ink">
          {showAll ? "Show fewer" : `Show all ${goal.milestones.length}`}
        </button>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          addMilestone(goal.id, draft);
          setDraft("");
        }}
        className="mt-3 flex items-center gap-2 border-t border-line pt-3"
      >
        <Plus size={15} className="text-faint" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a milestone"
          aria-label={`Add a milestone to "${goal.title}"`}
          className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-faint"
        />
      </form>
    </Panel>
  );
}
