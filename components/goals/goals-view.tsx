"use client";

import { useState } from "react";
import { Plus, Target } from "lucide-react";
import { useStore } from "@/lib/store";
import { goalProgress } from "@/lib/utils";
import { Panel } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { GoalCard } from "./goal-card";
import { GoalDialog } from "./goal-dialog";
import { CompletionChart } from "./completion-chart";

export function GoalsView() {
  const goals = useStore((s) => s.goals);
  const [open, setOpen] = useState(false);

  const avg = goals.length ? Math.round(goals.reduce((n, g) => n + goalProgress(g), 0) / goals.length) : 0;
  const milestonesDone = goals.reduce((n, g) => n + g.milestones.filter((m) => m.done).length, 0);
  const milestonesTotal = goals.reduce((n, g) => n + g.milestones.length, 0);
  const complete = goals.filter((g) => g.milestones.length > 0 && goalProgress(g) === 100).length;

  const stats = [
    { label: "Goals", value: goals.length },
    { label: "Average progress", value: `${avg}%` },
    { label: "Milestones done", value: `${milestonesDone}/${milestonesTotal}` },
    { label: "Goals complete", value: complete },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Panel className="grid grid-cols-2">
          {stats.map((s, i) => (
            <div key={s.label} className={`p-5 ${i % 2 === 0 ? "border-r border-line" : ""} ${i < 2 ? "border-b border-line" : ""}`}>
              <p className="tabular font-display text-3xl font-semibold tracking-tight">{s.value}</p>
              <p className="mt-1 text-xs text-muted">{s.label}</p>
            </div>
          ))}
        </Panel>
        <Panel>
          <CompletionChart />
        </Panel>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold tracking-tight">Your goals</h2>
        <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
          <Plus size={15} /> New goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <Panel>
          <EmptyState icon={Target} title="Set your first goal" hint="Break it into milestones and watch the progress ring fill up." action={<Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} /> New goal</Button>} />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {goals.map((g) => (
            <GoalCard key={g.id} goal={g} />
          ))}
        </div>
      )}

      <GoalDialog open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
