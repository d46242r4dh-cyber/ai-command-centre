"use client";

import { CalendarClock, Pencil, Target, Trash2 } from "lucide-react";
import type { Task } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn, friendlyDate, isOverdue } from "@/lib/utils";
import { Checkbox } from "./checkbox";
import { PrioritySignal } from "./priority-signal";

/** One row in a task list. */
export function TaskItem({ task, onEdit, compact = false }: { task: Task; onEdit?: (t: Task) => void; compact?: boolean }) {
  const toggleTask = useStore((s) => s.toggleTask);
  const deleteTask = useStore((s) => s.deleteTask);
  const goal = useStore((s) => s.goals.find((g) => g.id === task.goalId));
  const overdue = !task.done && isOverdue(task.due);

  return (
    <li className={cn("group flex items-center gap-3 rounded-xl px-3 transition-colors hover:bg-raised/70", compact ? "py-2" : "py-2.5")}>
      <Checkbox checked={task.done} onChange={() => toggleTask(task.id)} label={`Mark "${task.title}" as ${task.done ? "not done" : "done"}`} />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-[14px] transition-colors", task.done ? "text-faint line-through decoration-faint/60" : "text-ink")}>
          {task.title}
        </p>
        {!compact && (task.due || goal) && (
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
            {task.due && (
              <span className={cn("inline-flex items-center gap-1", overdue && "text-bad")}>
                <CalendarClock size={12} />
                {overdue ? `Overdue · ${friendlyDate(task.due)}` : friendlyDate(task.due)}
              </span>
            )}
            {goal && (
              <span className="inline-flex items-center gap-1">
                <Target size={12} />
                {goal.title}
              </span>
            )}
          </div>
        )}
      </div>
      {compact && task.due && overdue && <span className="text-xs text-bad">Overdue</span>}
      <PrioritySignal priority={task.priority} />
      {onEdit && (
        <div className="flex opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          <button onClick={() => onEdit(task)} className="grid h-8 w-8 place-items-center rounded-lg text-faint hover:bg-surface hover:text-ink" aria-label={`Edit "${task.title}"`}>
            <Pencil size={14} />
          </button>
          <button onClick={() => deleteTask(task.id)} className="grid h-8 w-8 place-items-center rounded-lg text-faint hover:bg-surface hover:text-bad" aria-label={`Delete "${task.title}"`}>
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </li>
  );
}
