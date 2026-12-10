"use client";

import { useMemo, useState } from "react";
import { CheckSquare, Search } from "lucide-react";
import type { Task } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn, dateKey, isOverdue } from "@/lib/utils";
import { Panel } from "@/components/ui/panel";
import { Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { AddTaskForm } from "./add-task-form";
import { TaskItem } from "./task-item";
import { EditTaskDialog } from "./edit-task-dialog";

const filters = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "overdue", label: "Overdue" },
  { id: "done", label: "Completed" },
] as const;
type Filter = (typeof filters)[number]["id"];

const priorityOrder = { high: 0, medium: 1, low: 2 };
const byPriority = (a: Task, b: Task) => priorityOrder[a.priority] - priorityOrder[b.priority];
const byDue = (a: Task, b: Task) => (a.due ?? "9999").localeCompare(b.due ?? "9999") || byPriority(a, b);

export function TasksView() {
  const tasks = useStore((s) => s.tasks);
  const clearCompleted = useStore((s) => s.clearCompleted);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);

  const today = dateKey();

  // Work out which tasks belong in each group
  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const visible = tasks.filter((t) => !q || t.title.toLowerCase().includes(q) || t.notes?.toLowerCase().includes(q));
    const open = visible.filter((t) => !t.done);
    const overdue = open.filter((t) => isOverdue(t.due)).sort(byDue);
    const dueToday = open.filter((t) => t.due === today).sort(byPriority);
    const upcoming = open.filter((t) => t.due && t.due > today).sort(byDue);
    const someday = open.filter((t) => !t.due).sort(byPriority);
    const done = visible.filter((t) => t.done).sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));

    const all = [
      { title: "Overdue", items: overdue, tone: "bad" },
      { title: "Today", items: dueToday },
      { title: "Upcoming", items: upcoming },
      { title: "No date", items: someday },
      { title: "Completed", items: done },
    ];
    const pick: Record<Filter, typeof all> = {
      all,
      today: [{ title: "Today", items: dueToday }],
      upcoming: [{ title: "Upcoming", items: upcoming }],
      overdue: [{ title: "Overdue", items: overdue, tone: "bad" }],
      done: [{ title: "Completed", items: done }],
    };
    return { list: pick[filter].filter((g) => g.items.length > 0), counts: { all: open.length, today: dueToday.length, upcoming: upcoming.length, overdue: overdue.length, done: done.length } };
  }, [tasks, filter, search, today]);

  const doneToday = tasks.filter((t) => t.done && t.completedAt?.startsWith(today)).length;

  return (
    <div className="space-y-5">
      <Panel className="p-4">
        <AddTaskForm />
      </Panel>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Filter tasks">
          {filters.map((f) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm transition-colors",
                filter === f.id ? "bg-ink text-bg font-medium" : "text-muted hover:bg-raised hover:text-ink",
              )}
            >
              {f.label}
              <span className={cn("tabular text-xs", filter === f.id ? "opacity-70" : "text-faint", f.id === "overdue" && groups.counts.overdue > 0 && filter !== f.id && "text-bad")}>
                {groups.counts[f.id]}
              </span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks" aria-label="Search tasks" className="pl-9" />
        </div>
      </div>

      <Panel className="p-2 sm:p-3">
        {groups.list.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title={search ? "No tasks match your search" : filter === "done" ? "Nothing completed yet" : "You're all clear"}
            hint={search ? "Try a different word." : "Add a task above and it will show up here."}
          />
        ) : (
          groups.list.map((g) => (
            <section key={g.title} className="mb-2 last:mb-0">
              <div className="flex items-center justify-between px-3 pt-3 pb-1">
                <h3 className={cn("text-xs font-semibold", g.tone === "bad" ? "text-bad" : "text-muted")}>
                  {g.title} <span className="tabular ml-1 font-normal text-faint">{g.items.length}</span>
                </h3>
                {g.title === "Completed" && (
                  <Button size="sm" variant="ghost" onClick={clearCompleted} className="h-7 text-xs">
                    Clear completed
                  </Button>
                )}
              </div>
              <ul>
                {g.items.map((t) => (
                  <TaskItem key={t.id} task={t} onEdit={setEditing} />
                ))}
              </ul>
            </section>
          ))
        )}
      </Panel>

      <p className="text-center text-xs text-faint">
        {doneToday > 0 ? `${doneToday} done today. Nice work.` : "Tip: press Ctrl + K anywhere to add a task quickly."}
      </p>

      <EditTaskDialog task={editing} onClose={() => setEditing(null)} />
    </div>
  );
}
