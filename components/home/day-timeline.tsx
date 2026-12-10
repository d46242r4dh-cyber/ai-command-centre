"use client";

import { useMemo } from "react";
import type { CalendarEvent } from "@/lib/types";
import { cn, friendlyTime, toMinutes } from "@/lib/utils";
import { eventColors } from "@/components/calendar/colors";

/**
 * A strip showing today from morning to midnight, with your events placed
 * on it and an amber line marking the current time.
 */
export function DayTimeline({ events, now }: { events: CalendarEvent[]; now: Date }) {
  const timed = events.filter((e) => e.start && e.end);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const earliest = Math.min(...timed.map((e) => toMinutes(e.start!)), nowMin, 6 * 60);
  const startMin = Math.floor(earliest / 60) * 60;
  const endMin = 24 * 60;
  const span = endMin - startMin;
  const pos = (m: number) => ((m - startMin) / span) * 100;

  // Put events whose labels would overlap on separate rows ("lanes").
  // Each label needs roughly 13% of the strip's width to be readable.
  const labelSpace = span * 0.13;
  const placed = useMemo(() => {
    const lanesEnd: number[] = [];
    return [...timed]
      .sort((a, b) => a.start!.localeCompare(b.start!))
      .map((e) => {
        const s = toMinutes(e.start!);
        let lane = lanesEnd.findIndex((end) => end <= s);
        if (lane === -1) lane = lanesEnd.length;
        lanesEnd[lane] = Math.max(toMinutes(e.end!), s + labelSpace);
        return { e, lane };
      });
  }, [timed, labelSpace]);
  const laneCount = Math.max(1, ...placed.map((p) => p.lane + 1));

  // Hour labels on multiples of 3 (6 am, 9 am, noon…)
  const hours: number[] = [];
  for (let h = Math.ceil(startMin / 60); h <= 24; h++) if (h % 3 === 0) hours.push(h);

  return (
    // On narrow screens the strip scrolls sideways so labels stay readable
    <div className="-mx-4 overflow-x-auto px-4 pt-2 sm:mx-0 sm:px-0">
      <div className="min-w-[640px]">
      <div className="relative rounded-2xl border border-line bg-bg/50" style={{ height: 16 + laneCount * 44 }}>
        {/* Hour grid lines */}
        {hours.map((h) => (
          <span key={h} className="absolute top-0 bottom-0 w-px bg-line/70" style={{ left: `${pos(h * 60)}%` }} />
        ))}
        {/* The part of the day that's already gone */}
        <div
          className="absolute top-0 bottom-0 left-0 rounded-l-2xl bg-[repeating-linear-gradient(135deg,transparent_0_6px,var(--line)_6px_7px)] opacity-60"
          style={{ width: `${pos(nowMin)}%` }}
          aria-hidden
        />
        {placed.map(({ e, lane }) => {
          const s = toMinutes(e.start!);
          const past = toMinutes(e.end!) <= nowMin;
          const top = 9 + lane * 44;
          return (
            <div key={e.id} className={cn(past && "opacity-45")} title={`${e.title}, ${friendlyTime(e.start)} – ${friendlyTime(e.end)}`}>
              {/* Labels near the right edge are drawn to the left of their start so they don't spill out */}
              <div
                className={cn("absolute pl-0.5", pos(s) > 84 && "text-right")}
                style={pos(s) > 84 ? { right: `${100 - pos(toMinutes(e.end!))}%`, top } : { left: `${pos(s)}%`, top }}
              >
                <p className="text-xs leading-tight font-medium whitespace-nowrap text-ink">{e.title}</p>
                <p className="tabular text-[11px] leading-tight whitespace-nowrap text-muted">{friendlyTime(e.start)}</p>
              </div>
              <span
                className={cn("absolute h-1.5 rounded-full", eventColors[e.color].dot)}
                style={{ left: `${pos(s)}%`, width: `max(${pos(toMinutes(e.end!)) - pos(s)}%, 6px)`, top: top + 31 }}
              />
            </div>
          );
        })}
        {/* Now marker */}
        <div className="absolute -top-1.5 -bottom-1.5 z-10 w-[2px] rounded-full bg-accent" style={{ left: `${pos(nowMin)}%` }} aria-hidden>
          <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-accent ring-4 ring-accent-soft" />
        </div>
      </div>
      <div className="relative mt-2 h-4">
        {hours.map((h) => (
          <span
            key={h}
            className="tabular absolute -translate-x-1/2 text-[11px] text-faint first:translate-x-0 last:-translate-x-full"
            style={{ left: `${pos(h * 60)}%` }}
          >
            {h === 24 ? "Midnight" : friendlyTime(`${h}:00`)}
          </span>
        ))}
      </div>
      </div>
    </div>
  );
}
