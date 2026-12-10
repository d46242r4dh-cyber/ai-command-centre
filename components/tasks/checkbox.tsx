import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[7px] border-[1.5px] transition-all",
        checked ? "border-accent bg-accent text-accent-ink" : "border-faint hover:border-accent",
      )}
    >
      {checked && <Check size={14} strokeWidth={3} className="animate-pop" />}
    </button>
  );
}
