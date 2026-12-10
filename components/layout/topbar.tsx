"use client";

import { Menu, Search } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { Brand } from "./brand";

export function Topbar({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) {
  return (
    <div className="sticky top-0 z-30 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <button
          onClick={onMenu}
          className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-raised hover:text-ink lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={19} />
        </button>
        <div className="lg:hidden">
          <Brand />
        </div>

        <button
          onClick={onSearch}
          className="ml-auto flex h-9 items-center gap-2.5 rounded-lg border border-line bg-surface px-3 text-sm text-faint transition-colors hover:text-muted sm:w-72 lg:ml-0"
          aria-label="Search or jump to (Ctrl K)"
        >
          <Search size={15} />
          <span className="hidden sm:inline">Search or jump to…</span>
          <kbd className="ml-auto hidden rounded-md border border-line px-1.5 text-[11px] sm:inline">Ctrl K</kbd>
        </button>

        <div className="flex items-center gap-2 lg:ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
