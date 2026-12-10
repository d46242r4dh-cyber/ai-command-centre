"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { CornerDownLeft, NotebookPen, Plus, Search, SunMoon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { navItems, settingsItem } from "./nav";
import { useStore } from "@/lib/store";
import { cn, dateKey } from "@/lib/utils";

type Command = { id: string; label: string; hint?: string; icon: LucideIcon; run: () => void };

/**
 * The command palette: press Ctrl + K (⌘ + K on Mac) anywhere.
 * Type to jump to a page, or type a task and press Enter to add it.
 */
export function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const addTask = useStore((s) => s.addTask);
  const addNote = useStore((s) => s.addNote);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut to open/close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the box each time it opens
      setQuery("");
      setIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const close = () => setOpen(false);

  const commands = useMemo<Command[]>(() => {
    const q = query.trim();
    const pages: Command[] = [...navItems, settingsItem].map((n) => ({
      id: n.href,
      label: `Go to ${n.label}`,
      icon: n.icon,
      run: () => router.push(n.href),
    }));
    const actions: Command[] = [
      {
        id: "note",
        label: "New note",
        icon: NotebookPen,
        run: () => {
          addNote();
          router.push("/notes");
        },
      },
      {
        id: "theme",
        label: resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme",
        icon: SunMoon,
        run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
    ];
    const all = [...pages, ...actions].filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
    if (q) {
      all.unshift({
        id: "add-task",
        label: `Add task “${q}”`,
        hint: "Due today",
        icon: Plus,
        run: () => addTask({ title: q, due: dateKey() }),
      });
    }
    return all;
  }, [query, router, resolvedTheme, setTheme, addTask, addNote]);

  if (!open) return null;

  const runAt = (i: number) => {
    const c = commands[i];
    if (!c) return;
    c.run();
    close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[14vh] backdrop-blur-[2px]" onMouseDown={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onMouseDown={(e) => e.stopPropagation()}
        className="animate-pop w-full max-w-lg overflow-hidden rounded-[20px] border border-line bg-surface shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={17} className="text-faint" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIndex((i) => Math.min(i + 1, commands.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setIndex((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                runAt(index);
              } else if (e.key === "Escape") {
                close();
              }
            }}
            placeholder="Jump to a page, or type a task to add"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
            aria-label="Command"
          />
          <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[11px] text-faint">Esc</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-2" role="listbox">
          {commands.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No matches</li>}
          {commands.map((c, i) => (
            <li key={c.id} role="option" aria-selected={i === index}>
              <button
                onMouseEnter={() => setIndex(i)}
                onClick={() => runAt(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm",
                  i === index ? "bg-raised text-ink" : "text-muted",
                )}
              >
                <c.icon size={16} className={i === index ? "text-accent-text" : "text-faint"} />
                <span className="flex-1 truncate">{c.label}</span>
                {c.hint && <span className="text-xs text-faint">{c.hint}</span>}
                {i === index && <CornerDownLeft size={14} className="text-faint" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
