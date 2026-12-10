"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";

const categories = ["Health", "Learning", "Career", "Money", "Personal", "Relationships"];

export function GoalDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="New goal">
      {open && <GoalForm onClose={onClose} />}
    </Dialog>
  );
}

function GoalForm({ onClose }: { onClose: () => void }) {
  const addGoal = useStore((s) => s.addGoal);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Personal");
  const [targetDate, setTargetDate] = useState("");
  const [description, setDescription] = useState("");
  const [milestones, setMilestones] = useState("");

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal({ title, category: category.trim() || "Personal", targetDate: targetDate || undefined, description: description || undefined, milestones: milestones.split("\n") });
    onClose();
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <label className="block">
        <Label>Goal</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Save for a holiday" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <Label>Category</Label>
          <Input list="goal-categories" value={category} onChange={(e) => setCategory(e.target.value)} />
          <datalist id="goal-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <label className="block">
          <Label>Target date</Label>
          <Input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
        </label>
      </div>
      <label className="block">
        <Label>Why it matters (optional)</Label>
        <Input value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <label className="block">
        <Label>Milestones, one per line</Label>
        <Textarea rows={4} value={milestones} onChange={(e) => setMilestones(e.target.value)} placeholder={"Open a savings account\nSave the first £200\nBook flights"} />
      </label>
      <p className="text-xs text-faint">Progress is worked out from how many milestones you tick off.</p>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!title.trim()}>
          Add goal
        </Button>
      </div>
    </form>
  );
}
