import type { Priority } from "@/lib/types";
import { cn } from "@/lib/utils";

const level: Record<Priority, number> = { low: 1, medium: 2, high: 3 };

/** Priority shown as signal bars: one bar = low, three bars = high. */
export function PrioritySignal({ priority, className }: { priority: Priority; className?: string }) {
  const n = level[priority];
  return (
    <span className={cn("inline-flex items-end gap-[2px]", className)} title={`${priority} priority`} aria-label={`${priority} priority`}>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] rounded-full",
            i <= n ? (priority === "high" ? "bg-bad" : priority === "medium" ? "bg-accent" : "bg-muted") : "bg-line",
          )}
          style={{ height: 4 + i * 3 }}
        />
      ))}
    </span>
  );
}
