"use client";

import { useHydration } from "@/lib/store";
import { Skeleton } from "./skeleton";

/** Shows placeholders until your saved data has loaded, then shows the page. */
export function Ready({ children }: { children: React.ReactNode }) {
  const ready = useHydration((s) => s.ready);
  if (!ready) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }
  return <>{children}</>;
}
