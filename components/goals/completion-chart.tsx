"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { addDays, format } from "date-fns";
import { useStore } from "@/lib/store";
import { dateKey } from "@/lib/utils";

type Row = { key: string; label: string; full: string; done: number };

/** Bar chart: how many tasks you completed on each of the last 14 days. */
export function CompletionChart() {
  const tasks = useStore((s) => s.tasks);

  const data = useMemo<Row[]>(() => {
    const counts: Record<string, number> = {};
    for (const t of tasks) if (t.done && t.completedAt) counts[dateKey(new Date(t.completedAt))] = (counts[dateKey(new Date(t.completedAt))] ?? 0) + 1;
    return Array.from({ length: 14 }, (_, i) => {
      const d = addDays(new Date(), i - 13);
      return { key: dateKey(d), label: format(d, "d"), full: format(d, "EEEE d MMM"), done: counts[dateKey(d)] ?? 0 };
    });
  }, [tasks]);

  const total = data.reduce((n, r) => n + r.done, 0);

  return (
    <div>
      <div className="flex items-baseline justify-between px-5 pt-4">
        <h2 className="font-display text-[15px] font-semibold tracking-tight">Tasks completed per day, last 14 days</h2>
        <p className="tabular text-sm text-muted">{total} total</p>
      </div>
      <div className="h-48 px-2 pt-3 pb-2" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 12, bottom: 0, left: -18 }} barCategoryGap={4}>
            <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="0" strokeOpacity={0.6} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--faint)", fontSize: 11 }} interval={0} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--faint)", fontSize: 11 }} width={40} />
            <Tooltip
              cursor={{ fill: "var(--raised)" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const r = payload[0].payload as Row;
                return (
                  <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-panel">
                    <p className="text-muted">{r.full}</p>
                    <p className="tabular mt-0.5 font-semibold text-ink">
                      {r.done} {r.done === 1 ? "task" : "tasks"} completed
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="done" fill="var(--chart)" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* The same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>Tasks completed per day, last 14 days</caption>
        <tbody>
          {data.map((r) => (
            <tr key={r.key}>
              <th>{r.full}</th>
              <td>{r.done}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
