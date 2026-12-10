"use client";

import { useState } from "react";
import type { Priority, Task } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";

export function EditTaskDialog({ task, onClose }: { task: Task | null; onClose: () => void }) {
  return (
    <Dialog open={!!task} onClose={onClose} title="Edit task">
      {/* "key" gives the form a fresh start each time a different task is opened */}
      {task && <EditForm key={task.id} task={task} onClose={onClose} />}
    </Dialog>
  );
}

function EditForm({ task, onClose }: { task: Task; onClose: () => void }) {
  const updateTask = useStore((s) => s.updateTask);
  const goals = useStore((s) => s.goals);
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes ?? "");
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [due, setDue] = useState(task.due ?? "");
  const [goalId, setGoalId] = useState(task.goalId ?? "");

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    updateTask(task.id, { title: title.trim(), notes: notes || undefined, priority, due: due || undefined, goalId: goalId || undefined });
    onClose();
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <label className="block">
        <Label>Title</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <Label>Priority</Label>
          <Select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </label>
        <label className="block">
          <Label>Due date</Label>
          <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
      </div>
      <label className="block">
        <Label>Linked goal</Label>
        <Select value={goalId} onChange={(e) => setGoalId(e.target.value)}>
          <option value="">None</option>
          {goals.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </Select>
      </label>
      <label className="block">
        <Label>Notes</Label>
        <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any details" />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save changes
        </Button>
      </div>
    </form>
  );
}
