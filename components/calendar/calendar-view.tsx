"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import type { CalendarEvent } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn, dateKey, friendlyTime } from "@/lib/utils";
import { Panel } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TaskItem } from "@/components/tasks/task-item";
import { eventColors } from "./colors";
import { EventDialog } from "./event-dialog";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Sorts events: all-day first, then by start time. */
export const byTime = (a: CalendarEvent, b: CalendarEvent) => (a.start ?? "").localeCompare(b.start ?? "");

export function CalendarView() {
  const events = useStore((s) => s.events);
  const tasks = useStore((s) => s.tasks);
  const today = dateKey();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(today);
  const [dialog, setDialog] = useState<{ open: boolean; event?: CalendarEvent | null }>({ open: false });

  // All the days to draw, including the end of last month and start of next
  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
        end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
      }),
    [month],
  );

  // Group events and tasks by date so each cell can look them up quickly
  const eventsByDay = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    for (const e of events) (map[e.date] ??= []).push(e);
    for (const k in map) map[k].sort(byTime);
    return map;
  }, [events]);
  const tasksByDay = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of tasks) if (t.due && !t.done) map[t.due] = (map[t.due] ?? 0) + 1;
    return map;
  }, [tasks]);

  const dayEvents = eventsByDay[selected] ?? [];
  const dayTasks = tasks.filter((t) => t.due === selected);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="mr-auto font-display text-xl font-semibold tracking-tight">
            {format(month, "MMMM")} <span className="font-normal text-muted">{format(month, "yyyy")}</span>
          </h2>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setMonth(startOfMonth(new Date()));
              setSelected(today);
            }}
          >
            Today
          </Button>
          <Button size="icon" variant="ghost" onClick={() => setMonth((m) => addMonths(m, -1))} aria-label="Previous month">
            <ChevronLeft size={18} />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month">
            <ChevronRight size={18} />
          </Button>
          <Button size="sm" variant="primary" onClick={() => setDialog({ open: true, event: null })}>
            <Plus size={15} /> Event
          </Button>
        </div>

        <div className="grid grid-cols-7 border-b border-line">
          {weekdays.map((d) => (
            <div key={d} className="px-2 py-2 text-center text-xs font-medium text-faint sm:text-left sm:px-3">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {days.map((day, i) => {
            const key = dateKey(day);
            const inMonth = isSameMonth(day, month);
            const isToday = key === today;
            const isSelected = key === selected;
            const evs = eventsByDay[key] ?? [];
            const taskCount = tasksByDay[key] ?? 0;
            return (
              <button
                key={key}
                onClick={() => setSelected(key)}
                onDoubleClick={() => {
                  setSelected(key);
                  setDialog({ open: true, event: null });
                }}
                aria-label={`${format(day, "EEEE d MMMM")}: ${evs.length} events, ${taskCount} tasks due`}
                aria-pressed={isSelected}
                className={cn(
                  "group relative flex min-h-[64px] flex-col gap-1 border-line p-1.5 text-left transition-colors sm:min-h-[104px] sm:p-2",
                  i % 7 !== 6 && "border-r",
                  i < days.length - 7 && "border-b",
                  !inMonth && "bg-bg/40",
                  isSelected ? "bg-accent-soft" : "hover:bg-raised/60",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "tabular grid h-6 min-w-6 place-items-center rounded-full px-1 text-xs",
                      isToday ? "bg-accent font-semibold text-accent-ink" : inMonth ? "text-ink" : "text-faint",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  {taskCount > 0 && (
                    <span className="tabular hidden text-[10px] text-muted sm:inline" title={`${taskCount} tasks due`}>
                      {taskCount} {taskCount === 1 ? "task" : "tasks"}
                    </span>
                  )}
                </div>
                {/* Phone: just dots. Larger screens: event names. */}
                <div className="flex flex-wrap gap-1 sm:hidden">
                  {evs.slice(0, 3).map((e) => (
                    <span key={e.id} className={cn("h-1.5 w-1.5 rounded-full", eventColors[e.color].dot)} />
                  ))}
                </div>
                <div className="hidden flex-col gap-0.5 sm:flex">
                  {evs.slice(0, 3).map((e) => (
                    <span key={e.id} className={cn("flex items-center gap-1.5 truncate rounded-md px-1.5 py-0.5 text-[11px]", eventColors[e.color].soft)}>
                      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", eventColors[e.color].dot)} />
                      <span className="truncate">{e.title}</span>
                    </span>
                  ))}
                  {evs.length > 3 && <span className="px-1.5 text-[11px] text-muted">+{evs.length - 3} more</span>}
                </div>
              </button>
            );
          })}
        </div>
      </Panel>

      {/* The selected day */}
      <Panel className="h-fit p-1">
        <div className="flex items-start justify-between px-4 pt-4 pb-2">
          <div>
            <p className="text-xs text-muted">{format(parseISO(selected), "EEEE")}</p>
            <h3 className="font-display text-2xl font-semibold tracking-tight">{format(parseISO(selected), "d MMMM")}</h3>
          </div>
          <Button size="icon" variant="secondary" onClick={() => setDialog({ open: true, event: null })} aria-label="Add event on this day">
            <Plus size={16} />
          </Button>
        </div>

        {dayEvents.length === 0 && dayTasks.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Nothing planned" hint="Add an event, or double-click a day on the calendar." />
        ) : (
          <div className="space-y-4 pb-3">
            {dayEvents.length > 0 && (
              <ul className="space-y-1 px-2">
                {dayEvents.map((e) => (
                  <li key={e.id}>
                    <button onClick={() => setDialog({ open: true, event: e })} className="flex w-full gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-raised">
                      <span className={cn("w-1 shrink-0 rounded-full", eventColors[e.color].dot)} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-ink">{e.title}</span>
                        <span className="tabular block text-xs text-muted">
                          {e.start ? `${friendlyTime(e.start)} – ${friendlyTime(e.end)}` : "All day"}
                        </span>
                        {e.notes && <span className="mt-0.5 block truncate text-xs text-faint">{e.notes}</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {dayTasks.length > 0 && (
              <div className="px-1">
                <p className="px-3 pb-1 text-xs font-semibold text-muted">Tasks due</p>
                <ul>
                  {dayTasks.map((t) => (
                    <TaskItem key={t.id} task={t} compact />
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Panel>

      <EventDialog open={dialog.open} event={dialog.event} defaultDate={selected} onClose={() => setDialog({ open: false })} />
    </div>
  );
}
