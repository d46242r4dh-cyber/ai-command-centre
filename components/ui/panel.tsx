import { cn } from "@/lib/utils";

/** The main container surface used across the app. */
export function Panel({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-[20px] border border-line bg-surface shadow-panel", className)} {...props}>
      {children}
    </div>
  );
}

export function PanelHeader({
  title,
  action,
  className,
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3 px-5 pt-4 pb-2", className)}>
      <h2 className="font-display text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
      {action}
    </div>
  );
}
