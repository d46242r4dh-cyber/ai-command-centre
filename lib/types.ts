// The "shapes" of the data in the app. TypeScript uses these to warn us
// if we ever try to save a task without a title, for example.

export type Priority = "low" | "medium" | "high";

export type Task = {
  id: string;
  title: string;
  notes?: string;
  done: boolean;
  priority: Priority;
  due?: string; // a date written as "2026-12-10"
  goalId?: string; // optional link to a goal
  createdAt: string;
  completedAt?: string;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
};

export type EventColor = "amber" | "sky" | "good" | "bad" | "violet";

export type CalendarEvent = {
  id: string;
  title: string;
  date: string; // "2026-12-10"
  start?: string; // "09:30"
  end?: string; // "10:15"
  color: EventColor;
  notes?: string;
};

export type Milestone = {
  id: string;
  title: string;
  done: boolean;
};

export type Goal = {
  id: string;
  title: string;
  description?: string;
  category: string;
  targetDate?: string;
  milestones: Milestone[];
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export type Settings = {
  name: string;
  city: string;
};
