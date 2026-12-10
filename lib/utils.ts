import { clsx, type ClassValue } from "clsx";
import { format, parseISO, isToday, isTomorrow, isYesterday, isBefore, startOfDay } from "date-fns";
import type { Goal } from "./types";

/** Joins CSS class names together, skipping empty ones. */
export function cn(...classes: ClassValue[]) {
  return clsx(classes);
}

/** Makes a unique id for each new item. */
export function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/** Today's date as "2026-12-10". */
export function dateKey(d: Date = new Date()) {
  return format(d, "yyyy-MM-dd");
}

/** Turns "2026-12-10" into a friendly label like "Today" or "Fri 12 Dec". */
export function friendlyDate(key: string) {
  const d = parseISO(key);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "EEE d MMM");
}

export function isOverdue(key?: string) {
  if (!key) return false;
  return isBefore(parseISO(key), startOfDay(new Date()));
}

/** Turns "14:30" into "2:30 pm". */
export function friendlyTime(t?: string) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour} ${suffix}` : `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Minutes since midnight for "14:30". */
export function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** A goal's progress from 0 to 100, based on finished milestones. */
export function goalProgress(goal: Goal) {
  if (goal.milestones.length === 0) return 0;
  const done = goal.milestones.filter((m) => m.done).length;
  return Math.round((done / goal.milestones.length) * 100);
}

export function greeting(d: Date = new Date()) {
  const h = d.getHours();
  if (h < 5) return "Working late";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
