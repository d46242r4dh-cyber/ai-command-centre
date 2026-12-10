import { cn } from "@/lib/utils";

const base =
  "w-full rounded-xl border border-line bg-raised px-3 text-sm text-ink placeholder:text-faint outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent-soft";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(base, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(base, "py-2.5 resize-none leading-relaxed", className)} {...props} />;
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(base, "h-10 pr-8 cursor-pointer", className)} {...props} />;
}

export function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("mb-1.5 block text-xs font-medium text-muted", className)}>{children}</span>;
}
