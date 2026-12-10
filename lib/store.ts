"use client";

/*
  THE STORE
  This is the app's memory. Every task, note, event, goal and chat message
  lives here. "persist" copies it into your browser's storage (localStorage),
  so nothing is lost when you refresh or close the tab.

  Pages read from the store like this:
    const tasks = useStore((s) => s.tasks);
  and change it like this:
    const addTask = useStore((s) => s.addTask);
    addTask({ title: "Buy milk", priority: "low" });
*/

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addDays } from "date-fns";
import type { CalendarEvent, ChatMessage, Goal, Note, Priority, Settings, Task } from "./types";
import { dateKey, uid } from "./utils";

type NewTask = { title: string; priority?: Priority; due?: string; notes?: string; goalId?: string };
type NewEvent = Omit<CalendarEvent, "id">;
type NewGoal = { title: string; description?: string; category: string; targetDate?: string; milestones: string[] };

export type AppState = {
  tasks: Task[];
  notes: Note[];
  events: CalendarEvent[];
  goals: Goal[];
  chat: ChatMessage[];
  settings: Settings;

  // Tasks
  addTask: (t: NewTask) => void;
  updateTask: (id: string, changes: Partial<Task>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  clearCompleted: () => void;

  // Notes
  addNote: () => string;
  updateNote: (id: string, changes: Partial<Pick<Note, "title" | "body" | "pinned">>) => void;
  deleteNote: (id: string) => void;

  // Calendar
  addEvent: (e: NewEvent) => void;
  updateEvent: (id: string, changes: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;

  // Goals
  addGoal: (g: NewGoal) => void;
  updateGoal: (id: string, changes: Partial<Omit<Goal, "id" | "milestones">>) => void;
  deleteGoal: (id: string) => void;
  addMilestone: (goalId: string, title: string) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  deleteMilestone: (goalId: string, milestoneId: string) => void;

  // Assistant
  addChatMessage: (m: ChatMessage) => void;
  updateChatMessage: (id: string, content: string) => void;
  clearChat: () => void;

  // Settings & data
  updateSettings: (changes: Partial<Settings>) => void;
  replaceAll: (data: Partial<Pick<AppState, "tasks" | "notes" | "events" | "goals" | "settings">>) => void;
  resetToSample: () => void;
  eraseEverything: () => void;
};

const now = () => new Date().toISOString();

/** Example content shown the first time you open the app, so it never looks empty. */
function sampleData() {
  const d = (offset: number) => dateKey(addDays(new Date(), offset));
  const fitness = uid();
  const course = uid();
  const reading = uid();

  const goals: Goal[] = [
    {
      id: fitness,
      title: "Run a 10K",
      description: "Build up from 3 runs a week to race day.",
      category: "Health",
      targetDate: d(60),
      createdAt: now(),
      milestones: [
        { id: uid(), title: "Run 5K without stopping", done: true },
        { id: uid(), title: "Three runs a week for a month", done: true },
        { id: uid(), title: "Run 8K", done: false },
        { id: uid(), title: "Sign up for a race", done: false },
      ],
    },
    {
      id: course,
      title: "Finish the web development course",
      description: "Learn enough to build and publish my own apps.",
      category: "Learning",
      targetDate: d(90),
      createdAt: now(),
      milestones: [
        { id: uid(), title: "HTML & CSS basics", done: true },
        { id: uid(), title: "JavaScript fundamentals", done: false },
        { id: uid(), title: "Build the command centre", done: false },
      ],
    },
    {
      id: reading,
      title: "Read 12 books this year",
      category: "Personal",
      targetDate: d(200),
      createdAt: now(),
      milestones: Array.from({ length: 12 }, (_, i) => ({ id: uid(), title: `Book ${i + 1}`, done: i < 7 })),
    },
  ];

  const tasks: Task[] = [
    { id: uid(), title: "Plan the week ahead", priority: "high", due: d(0), done: false, createdAt: now() },
    { id: uid(), title: "30 minute run", priority: "medium", due: d(0), done: false, goalId: fitness, createdAt: now() },
    { id: uid(), title: "Reply to Sam about the weekend", priority: "low", due: d(0), done: true, createdAt: now(), completedAt: now() },
    { id: uid(), title: "Watch JavaScript lesson 4", priority: "medium", due: d(1), done: false, goalId: course, createdAt: now() },
    { id: uid(), title: "Book dentist appointment", priority: "high", due: d(-1), done: false, createdAt: now() },
    { id: uid(), title: "Grocery shop", priority: "low", due: d(2), done: false, createdAt: now() },
    { id: uid(), title: "Tidy desk", priority: "low", done: true, createdAt: now(), completedAt: addDays(new Date(), -2).toISOString() },
    { id: uid(), title: "Pay phone bill", priority: "medium", done: true, createdAt: now(), completedAt: addDays(new Date(), -3).toISOString() },
    { id: uid(), title: "Stretch for 10 minutes", priority: "low", done: true, createdAt: now(), completedAt: addDays(new Date(), -5).toISOString() },
  ];

  const events: CalendarEvent[] = [
    { id: uid(), title: "Team stand-up", date: d(0), start: "09:30", end: "10:00", color: "sky" },
    { id: uid(), title: "Lunch with Priya", date: d(0), start: "12:30", end: "13:30", color: "amber" },
    { id: uid(), title: "Gym", date: d(0), start: "18:00", end: "19:00", color: "good" },
    { id: uid(), title: "Project review", date: d(1), start: "14:00", end: "15:00", color: "violet" },
    { id: uid(), title: "Mum's birthday", date: d(4), color: "bad" },
    { id: uid(), title: "Long run", date: d(5), start: "08:00", end: "09:30", color: "good" },
  ];

  const notes: Note[] = [
    {
      id: uid(),
      title: "Welcome to your command centre",
      body:
        "Everything here is saved in your browser automatically.\n\nTry this:\n- Press Ctrl + K (or ⌘ + K on a Mac) to jump anywhere or add a task\n- Tick off a task on the home screen\n- Ask the assistant to plan your day\n\nThis sample content can be cleared from Settings whenever you like.",
      pinned: true,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: uid(),
      title: "App ideas",
      body: "- A habit streak tracker\n- Shared shopping list\n- Recipe box with a meal planner",
      pinned: false,
      createdAt: now(),
      updatedAt: addDays(new Date(), -1).toISOString(),
    },
  ];

  return { tasks, events, notes, goals };
}

const emptySettings: Settings = { name: "", city: "London" };

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...sampleData(),
      chat: [],
      settings: emptySettings,

      addTask: (t) =>
        set((s) => ({
          tasks: [
            { id: uid(), title: t.title.trim(), priority: t.priority ?? "medium", due: t.due, notes: t.notes, goalId: t.goalId, done: false, createdAt: now() },
            ...s.tasks,
          ],
        })),
      updateTask: (id, changes) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...changes } : t)) })),
      toggleTask: (id) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done, completedAt: !t.done ? now() : undefined } : t)),
        })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      clearCompleted: () => set((s) => ({ tasks: s.tasks.filter((t) => !t.done) })),

      addNote: () => {
        const id = uid();
        set((s) => ({ notes: [{ id, title: "", body: "", pinned: false, createdAt: now(), updatedAt: now() }, ...s.notes] }));
        return id;
      },
      updateNote: (id, changes) =>
        set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, ...changes, updatedAt: now() } : n)) })),
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      addEvent: (e) => set((s) => ({ events: [...s.events, { ...e, id: uid() }] })),
      updateEvent: (id, changes) => set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...changes } : e)) })),
      deleteEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      addGoal: (g) =>
        set((s) => ({
          goals: [
            ...s.goals,
            {
              id: uid(),
              title: g.title.trim(),
              description: g.description,
              category: g.category,
              targetDate: g.targetDate,
              createdAt: now(),
              milestones: g.milestones.filter((m) => m.trim()).map((m) => ({ id: uid(), title: m.trim(), done: false })),
            },
          ],
        })),
      updateGoal: (id, changes) => set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...changes } : g)) })),
      deleteGoal: (id) =>
        set((s) => ({
          goals: s.goals.filter((g) => g.id !== id),
          tasks: s.tasks.map((t) => (t.goalId === id ? { ...t, goalId: undefined } : t)),
        })),
      addMilestone: (goalId, title) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId ? { ...g, milestones: [...g.milestones, { id: uid(), title: title.trim(), done: false }] } : g,
          ),
        })),
      toggleMilestone: (goalId, milestoneId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId
              ? { ...g, milestones: g.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m)) }
              : g,
          ),
        })),
      deleteMilestone: (goalId, milestoneId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId ? { ...g, milestones: g.milestones.filter((m) => m.id !== milestoneId) } : g,
          ),
        })),

      addChatMessage: (m) => set((s) => ({ chat: [...s.chat, m] })),
      updateChatMessage: (id, content) => set((s) => ({ chat: s.chat.map((m) => (m.id === id ? { ...m, content } : m)) })),
      clearChat: () => set({ chat: [] }),

      updateSettings: (changes) => set((s) => ({ settings: { ...s.settings, ...changes } })),
      replaceAll: (data) => set({ ...data }),
      resetToSample: () => set({ ...sampleData(), chat: [] }),
      eraseEverything: () => set({ tasks: [], notes: [], events: [], goals: [], chat: [], settings: { ...get().settings } }),
    }),
    {
      name: "ai-command-centre",
      version: 1,
      // We load saved data ourselves after the page appears (see components/providers.tsx).
      // This avoids a mismatch between the server-rendered page and your saved data.
      skipHydration: true,
    },
  ),
);

/** A tiny separate store that remembers whether saved data has finished loading. */
export const useHydration = create<{ ready: boolean; setReady: () => void }>((set) => ({
  ready: false,
  setReady: () => set({ ready: true }),
}));
