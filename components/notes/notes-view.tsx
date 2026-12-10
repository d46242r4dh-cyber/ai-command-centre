"use client";

import { useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft, NotebookPen, Pin, PinOff, Plus, Search, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/ui/panel";
import { Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function NotesView() {
  const notes = useStore((s) => s.notes);
  const addNote = useStore((s) => s.addNote);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // On phones we show either the list or the editor, not both
  const [mobileEditing, setMobileEditing] = useState(false);

  const sorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, search]);

  const selected = notes.find((n) => n.id === selectedId) ?? sorted[0];

  function create() {
    const id = addNote();
    setSelectedId(id);
    setSearch("");
    setMobileEditing(true);
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:h-[calc(100dvh-220px)] lg:min-h-[520px] lg:grid-cols-[320px_minmax(0,1fr)]">
      {/* List of notes */}
      <Panel className={cn("flex min-h-0 flex-col overflow-hidden", mobileEditing && "hidden lg:flex")}>
        <div className="flex gap-2 border-b border-line p-3">
          <div className="relative flex-1">
            <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notes" aria-label="Search notes" className="pl-9" />
          </div>
          <Button variant="primary" size="icon" className="h-10 w-10" onClick={create} aria-label="New note" title="New note">
            <Plus size={18} />
          </Button>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto p-2">
          {sorted.length === 0 && (
            <EmptyState icon={NotebookPen} title={search ? "No notes match" : "No notes yet"} hint={search ? "Try another word." : "Capture ideas, lists and anything worth remembering."} />
          )}
          {sorted.map((n) => {
            const active = selected?.id === n.id;
            return (
              <li key={n.id}>
                <button
                  onClick={() => {
                    setSelectedId(n.id);
                    setMobileEditing(true);
                  }}
                  className={cn("w-full rounded-xl px-3 py-3 text-left transition-colors", active ? "bg-raised" : "hover:bg-raised/60")}
                >
                  <div className="flex items-center gap-2">
                    <p className={cn("flex-1 truncate text-sm font-medium", n.title ? "text-ink" : "text-faint")}>{n.title || "Untitled note"}</p>
                    {n.pinned && <Pin size={13} className="shrink-0 text-accent-text" aria-label="Pinned" />}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted">{n.body.trim() || "Empty"}</p>
                  <p className="mt-1.5 text-[11px] text-faint">{formatDistanceToNow(new Date(n.updatedAt), { addSuffix: true })}</p>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      {/* Editor */}
      <Panel className={cn("flex min-h-[60vh] flex-col overflow-hidden lg:min-h-0", !mobileEditing && "hidden lg:flex")}>
        {selected ? (
          <NoteEditor key={selected.id} id={selected.id} onBack={() => setMobileEditing(false)} />
        ) : (
          <div className="grid flex-1 place-items-center">
            <EmptyState icon={NotebookPen} title="Pick a note or start a new one" action={<Button variant="primary" onClick={create}><Plus size={16} /> New note</Button>} />
          </div>
        )}
      </Panel>
    </div>
  );
}

function NoteEditor({ id, onBack }: { id: string; onBack: () => void }) {
  const note = useStore((s) => s.notes.find((n) => n.id === id));
  const updateNote = useStore((s) => s.updateNote);
  const deleteNote = useStore((s) => s.deleteNote);
  if (!note) return null;

  const words = note.body.trim() ? note.body.trim().split(/\s+/).length : 0;

  return (
    <>
      <div className="flex items-center gap-1 border-b border-line px-3 py-2">
        <Button variant="ghost" size="icon" onClick={onBack} className="lg:hidden" aria-label="Back to notes">
          <ArrowLeft size={17} />
        </Button>
        <p className="flex-1 px-2 text-xs text-faint">
          Saved automatically · <span className="tabular">{words}</span> {words === 1 ? "word" : "words"}
        </p>
        <Button variant="ghost" size="icon" onClick={() => updateNote(id, { pinned: !note.pinned })} aria-label={note.pinned ? "Unpin note" : "Pin note"} title={note.pinned ? "Unpin" : "Pin to top"}>
          {note.pinned ? <PinOff size={16} /> : <Pin size={16} />}
        </Button>
        <Button
          variant="danger"
          size="icon"
          onClick={() => {
            if (confirm("Delete this note? This can't be undone.")) deleteNote(id);
          }}
          aria-label="Delete note"
          title="Delete"
        >
          <Trash2 size={16} />
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-5 py-5 sm:px-10 sm:py-8">
        <input
          value={note.title}
          onChange={(e) => updateNote(id, { title: e.target.value })}
          placeholder="Title"
          aria-label="Note title"
          autoFocus={!note.title}
          className="w-full bg-transparent font-display text-2xl font-semibold tracking-tight text-ink outline-none placeholder:text-faint sm:text-[28px]"
        />
        <textarea
          value={note.body}
          onChange={(e) => updateNote(id, { body: e.target.value })}
          placeholder="Start writing…"
          aria-label="Note text"
          className="mt-4 min-h-[40vh] w-full max-w-[68ch] flex-1 resize-none bg-transparent text-[15px] leading-[1.75] text-ink outline-none placeholder:text-faint lg:min-h-0"
        />
      </div>
    </>
  );
}
