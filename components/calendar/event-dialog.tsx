"use client";

import { useState } from "react";
import type { CalendarEvent, EventColor } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { eventColors } from "./colors";

type Props = {
  open: boolean;
  onClose: () => void;
  /** An existing event to edit, or nothing to create a new one */
  event?: CalendarEvent | null;
  defaultDate: string;
};

export function EventDialog({ open, onClose, event, defaultDate }: Props) {
  return (
    <Dialog open={open} onClose={onClose} title={event ? "Edit event" : "New event"}>
      {open && <EventForm key={event?.id ?? defaultDate} event={event} defaultDate={defaultDate} onClose={onClose} />}
    </Dialog>
  );
}

function EventForm({ event, defaultDate, onClose }: { event?: CalendarEvent | null; defaultDate: string; onClose: () => void }) {
  const addEvent = useStore((s) => s.addEvent);
  const updateEvent = useStore((s) => s.updateEvent);
  const deleteEvent = useStore((s) => s.deleteEvent);

  const [title, setTitle] = useState(event?.title ?? "");
  const [date, setDate] = useState(event?.date ?? defaultDate);
  const [allDay, setAllDay] = useState(event ? !event.start : false);
  const [start, setStart] = useState(event?.start ?? "09:00");
  const [end, setEnd] = useState(event?.end ?? "10:00");
  const [color, setColor] = useState<EventColor>(event?.color ?? "sky");
  const [notes, setNotes] = useState(event?.notes ?? "");

  const timeError = !allDay && end <= start ? "End time must be after the start time." : "";

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || timeError) return;
    const data = {
      title: title.trim(),
      date,
      start: allDay ? undefined : start,
      end: allDay ? undefined : end,
      color,
      notes: notes || undefined,
    };
    if (event) updateEvent(event.id, data);
    else addEvent(data);
    onClose();
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <label className="block">
        <Label>Title</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Coffee with Alex" />
      </label>
      <label className="block">
        <Label>Date</Label>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
        All day
      </label>
      {!allDay && (
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <Label>Starts</Label>
            <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label className="block">
            <Label>Ends</Label>
            <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
          {timeError && <p className="col-span-2 -mt-1 text-xs text-bad">{timeError}</p>}
        </div>
      )}
      <div>
        <Label>Colour</Label>
        <div className="flex gap-2">
          {(Object.keys(eventColors) as EventColor[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={eventColors[c].label}
              aria-pressed={color === c}
              className={cn("h-8 w-8 rounded-full border-2 transition-transform", eventColors[c].dot, color === c ? "scale-110 border-ink" : "border-transparent")}
            />
          ))}
        </div>
      </div>
      <label className="block">
        <Label>Notes</Label>
        <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Location, agenda, anything else" />
      </label>
      <div className="flex items-center gap-2 pt-1">
        {event && (
          <Button
            type="button"
            variant="danger"
            onClick={() => {
              deleteEvent(event.id);
              onClose();
            }}
          >
            Delete
          </Button>
        )}
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!title.trim() || !!timeError}>
            {event ? "Save changes" : "Add event"}
          </Button>
        </div>
      </div>
    </form>
  );
}
