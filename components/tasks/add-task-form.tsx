"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { Priority } from "@/lib/types";
import { useStore } from "@/lib/store";
import { dateKey } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";

/** The bar at the top of the Tasks page for adding a new task. */
export function AddTaskForm() {
  const addTask = useStore((s) => s.addTask);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [due, setDue] = useState(dateKey());

  function submit(e: React.FormEvent) {
    e.preventDefault(); // stop the browser reloading the page
    if (!title.trim()) return;
    addTask({ title, priority, due: due || undefined });
    setTitle("");
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" aria-label="Task title" className="h-11 flex-1 text-[15px]" />
      <div className="flex gap-2">
        <Select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} aria-label="Priority" className="h-11 w-auto">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </Select>
        <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" className="h-11 w-auto" />
        <Button type="submit" variant="primary" className="h-11" disabled={!title.trim()}>
          <Plus size={16} /> Add task
        </Button>
      </div>
    </form>
  );
}
