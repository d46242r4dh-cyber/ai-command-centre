import { cn } from "@/lib/utils";

/** Grey placeholder shown for a moment while saved data loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-raised", className)} />;
}
