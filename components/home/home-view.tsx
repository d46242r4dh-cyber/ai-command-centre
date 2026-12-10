"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { addDays, format, parseISO } from "date-fns";
import { CalendarDays, CheckSquare, NotebookPen, Plus, Sparkles, Target } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, dateKey, friendlyDate, friendlyTime, goalProgress, greeting, isOverdue, toMinutes } from "@/lib/utils";
import { useNow } from "@/hooks/use-now";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { ProgressBar } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { TaskItem } from "@/components/tasks/task-item";
import { eventColors } from "@/components/calendar/colors";
import { WeatherWidget } from "@/components/widgets/weather-widget";
import { FocusTimer } from "@/components/widgets/focus-timer";
import { QuoteWidget } from "@/components/widgets/quote-widget";
import { DayTimeline } from "./day-timeline";

function until(mins: number) {
  if (mins < 60) return `in ${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `in ${h}h ${m}m` : `in ${h}h`;
}

const SeeAll = ({ href, children = "See all" }: { href: string; children?: React.ReactNode }) => (
  <Link href={href} className="text-xs text-muted hover:text-ink">
    {children}
  </Link>
);

export function HomeView() {
  const now = useNow();
  const today = dateKey(now);
  const { tasks, events, goals, notes, settings, addTask } = useStore();
  const [quick, setQuick] = useState("");

  const todaysEvents = useMemo(() => events.filter((e) => e.date === today), [events, today]);
  const focusTasks = useMemo(() => {
    const order = { high: 0, medium: 1, low: 2 };
    return tasks
      .filter((t) => (!t.done && (t.due === today || isOverdue(t.due))) || (t.done && t.due === today))
      .sort((a, b) => Number(a.done) - Number(b.done) || order[a.priority] - order[b.priority]);
  }, [tasks, today]);
  const upcoming = useMemo(() => {
    const limit = dateKey(addDays(now, 7));
    return events
      .filter((e) => e.date > today && e.date <= limit)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.start ?? "").localeCompare(b.start ?? ""))
      .slice(0, 5);
  }, [events, today, now]);
  const recentNotes = useMemo(() => [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3), [notes]);

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const next = todaysEvents.filter((e) => e.start && toMinutes(e.start) > nowMin).sort((a, b) => a.start!.localeCompare(b.start!))[0];
  const current = todaysEvents.find((e) => e.start && e.end && toMinutes(e.start) <= nowMin && toMinutes(e.end) > nowMin);
  const leftToday = focusTasks.filter((t) => !t.done).length;
  const doneToday = focusTasks.filter((t) => t.done).length;
  const overdue = tasks.filter((t) => !t.done && isOverdue(t.due)).length;

  return (
    <div className="space-y-6">
      {/* Hero: greeting and the shape of your day */}
      <section className="animate-rise">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div>
            <p className="text-sm text-muted">{format(now, "EEEE d MMMM")}</p>
            <h1 className="mt-1 font-display text-[34px] leading-[1.05] font-semibold tracking-[-0.02em] sm:text-5xl">
              {greeting(now)}
              {settings.name ? `, ${settings.name}` : ""}.
            </h1>
          </div>
          <p className="tabular font-display text-2xl font-medium text-muted sm:text-3xl" aria-label="Current time">
            {format(now, "HH:mm")}
          </p>
        </div>
        <p className="mt-3 max-w-2xl text-[15px] text-muted">
          {current ? (
            <>
              Now: <span className="text-ink">{current.title}</span> until {friendlyTime(current.end)}.{" "}
            </>
          ) : null}
          {next ? (
            <>
              Next up: <span className="text-ink">{next.title}</span> {until(toMinutes(next.start!) - nowMin)}.{" "}
            </>
          ) : !current ? (
            "Nothing else on the calendar today. "
          ) : null}
          {leftToday > 0 ? `${leftToday} ${leftToday === 1 ? "task" : "tasks"} left to do` : "Your task list for today is clear"}
          {overdue > 0 && <span className="text-bad">, {overdue} overdue</span>}.
        </p>
        <div className="mt-5">
          <DayTimeline events={todaysEvents} now={now} />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
            {/* Today's tasks */}
            <Panel className="flex flex-col">
              <PanelHeader
                title={
                  <>
                    Today&apos;s tasks{" "}
                    <span className="tabular ml-1 text-sm font-normal text-muted">
                      {doneToday}/{focusTasks.length}
                    </span>
                  </>
                }
                action={<SeeAll href="/tasks" />}
              />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!quick.trim()) return;
                  addTask({ title: quick, due: today });
                  setQuick("");
                }}
                className="mx-5 mb-2 flex items-center gap-2 rounded-xl border border-dashed border-line px-3"
              >
                <Plus size={15} className="text-faint" />
                <input value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Add a task for today" aria-label="Add a task for today" className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-faint" />
              </form>
              <div className="px-2 pb-3">
                {focusTasks.length === 0 ? (
                  <EmptyState icon={CheckSquare} title="Nothing due today" hint="Enjoy it, or add something above." />
                ) : (
                  <ul>
                    {focusTasks.slice(0, 7).map((t) => (
                      <TaskItem key={t.id} task={t} compact />
                    ))}
                  </ul>
                )}
              </div>
            </Panel>

            {/* Upcoming */}
            <Panel>
              <PanelHeader title="Coming up this week" action={<SeeAll href="/calendar">Calendar</SeeAll>} />
              {upcoming.length === 0 ? (
                <EmptyState icon={CalendarDays} title="A quiet week ahead" hint="Events you add to the calendar appear here." />
              ) : (
                <ul className="px-3 pb-3">
                  {upcoming.map((e) => (
                    <li key={e.id} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
                      <div className="w-12 shrink-0 text-center">
                        <p className="text-[11px] text-muted">{format(parseISO(e.date), "EEE")}</p>
                        <p className="tabular font-display text-lg leading-tight font-semibold">{format(parseISO(e.date), "d")}</p>
                      </div>
                      <span className={cn("h-8 w-1 shrink-0 rounded-full", eventColors[e.color].dot)} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{e.title}</p>
                        <p className="text-xs text-muted">
                          {friendlyDate(e.date)} · {e.start ? friendlyTime(e.start) : "All day"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
            {/* Goals */}
            <Panel>
              <PanelHeader title="Goal progress" action={<SeeAll href="/goals" />} />
              {goals.length === 0 ? (
                <EmptyState icon={Target} title="No goals yet" action={<Link href="/goals" className="text-sm text-accent-text hover:underline">Set a goal</Link>} />
              ) : (
                <ul className="space-y-4 px-5 pt-2 pb-5">
                  {goals.slice(0, 4).map((g) => {
                    const p = goalProgress(g);
                    return (
                      <li key={g.id}>
                        <div className="mb-1.5 flex items-baseline justify-between gap-3">
                          <span className="truncate text-sm">{g.title}</span>
                          <span className="tabular text-xs text-muted">{p}%</span>
                        </div>
                        <ProgressBar value={p} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>

            {/* Notes */}
            <Panel>
              <PanelHeader title="Recent notes" action={<SeeAll href="/notes" />} />
              {recentNotes.length === 0 ? (
                <EmptyState icon={NotebookPen} title="No notes yet" />
              ) : (
                <ul className="px-3 pb-3">
                  {recentNotes.map((n) => (
                    <li key={n.id}>
                      <Link href="/notes" className="block rounded-xl px-2 py-2.5 hover:bg-raised/70">
                        <p className="truncate text-sm font-medium">{n.title || "Untitled note"}</p>
                        <p className="truncate text-xs text-muted">{n.body.replace(/\s+/g, " ").trim() || "Empty"}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>

        {/* Widgets column */}
        <div className="space-y-5">
          <WeatherWidget />
          <FocusTimer />
          <Link href="/assistant" className="group block">
            <Panel className="flex items-center gap-4 p-5 transition-colors group-hover:border-faint">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
                <Sparkles size={19} />
              </span>
              <div>
                <p className="text-sm font-medium">Ask the assistant</p>
                <p className="text-xs text-muted">“What should I focus on today?”</p>
              </div>
            </Panel>
          </Link>
          <QuoteWidget />
        </div>
      </div>
    </div>
  );
}
