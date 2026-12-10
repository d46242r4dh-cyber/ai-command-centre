import { format, parseISO } from "date-fns";
import type { AppState } from "./store";
import { dateKey, goalProgress, isOverdue } from "./utils";

/** Writes a plain-text summary of your data for the assistant to read. */
export function buildContext(s: Pick<AppState, "tasks" | "events" | "goals" | "notes" | "settings">) {
  const now = new Date();
  const today = dateKey(now);
  const lines: string[] = [];

  lines.push(`Now: ${format(now, "EEEE d MMMM yyyy, HH:mm")}${s.settings.name ? `. User's name: ${s.settings.name}` : ""}.`);

  const open = s.tasks.filter((t) => !t.done);
  lines.push("", `OPEN TASKS (${open.length}):`);
  for (const t of open.slice(0, 60)) {
    const goal = s.goals.find((g) => g.id === t.goalId);
    const due = t.due ? (isOverdue(t.due) ? `OVERDUE, was due ${t.due}` : t.due === today ? "due today" : `due ${t.due}`) : "no due date";
    lines.push(`- ${t.title} [${t.priority} priority, ${due}${goal ? `, goal: ${goal.title}` : ""}]${t.notes ? ` Notes: ${t.notes}` : ""}`);
  }
  const doneRecently = s.tasks.filter((t) => t.done && t.completedAt && t.completedAt >= dateKey(new Date(Date.now() - 7 * 864e5)));
  lines.push("", `COMPLETED IN THE LAST 7 DAYS: ${doneRecently.length}${doneRecently.length ? ` (${doneRecently.slice(0, 15).map((t) => t.title).join("; ")})` : ""}`);

  const upcoming = s.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date) || (a.start ?? "").localeCompare(b.start ?? ""));
  lines.push("", "CALENDAR (today onwards):");
  for (const e of upcoming.slice(0, 40)) {
    lines.push(`- ${format(parseISO(e.date), "EEE d MMM")}${e.start ? ` ${e.start}–${e.end}` : " (all day)"}: ${e.title}${e.notes ? ` (${e.notes})` : ""}`);
  }

  lines.push("", "GOALS:");
  for (const g of s.goals) {
    const next = g.milestones.filter((m) => !m.done).slice(0, 3).map((m) => m.title);
    lines.push(`- ${g.title} [${g.category}, ${goalProgress(g)}% done${g.targetDate ? `, target ${g.targetDate}` : ""}]${next.length ? ` Next milestones: ${next.join("; ")}` : ""}`);
  }

  lines.push("", "NOTES (most recent first):");
  for (const n of [...s.notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 10)) {
    lines.push(`- ${n.title || "Untitled"}: ${n.body.replace(/\s+/g, " ").slice(0, 300)}`);
  }

  return lines.join("\n");
}
