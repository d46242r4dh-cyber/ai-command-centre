import type { EventColor } from "@/lib/types";

/** Tailwind classes for each event colour. */
export const eventColors: Record<EventColor, { dot: string; soft: string; label: string }> = {
  amber: { dot: "bg-accent", soft: "bg-accent/15 text-ink", label: "Amber" },
  sky: { dot: "bg-sky", soft: "bg-sky/15 text-ink", label: "Blue" },
  good: { dot: "bg-good", soft: "bg-good/15 text-ink", label: "Green" },
  bad: { dot: "bg-bad", soft: "bg-bad/15 text-ink", label: "Red" },
  violet: { dot: "bg-violet", soft: "bg-violet/15 text-ink", label: "Violet" },
};
