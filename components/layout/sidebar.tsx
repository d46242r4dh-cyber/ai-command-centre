"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navItems, settingsItem } from "./nav";
import { Brand } from "./brand";
import { useStore } from "@/lib/store";

function NavLink({ href, label, icon: Icon, onNavigate }: (typeof navItems)[number] & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] transition-colors",
        active ? "bg-raised font-medium text-ink" : "text-muted hover:bg-raised/60 hover:text-ink",
      )}
    >
      {active && <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-accent" />}
      <Icon size={18} className={active ? "text-accent-text" : "text-faint group-hover:text-muted"} />
      {label}
    </Link>
  );
}

/** The menu on the left. On phones the same content appears in a slide-out drawer. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const name = useStore((s) => s.settings.name);
  const openTasks = useStore((s) => s.tasks.filter((t) => !t.done).length);

  return (
    <div className="flex h-full flex-col">
      <div className="px-3 pt-1 pb-6">
        <Brand />
      </div>
      <nav className="flex flex-col gap-0.5" aria-label="Main">
        {navItems.map((item) => (
          <div key={item.href} className="relative">
            <NavLink {...item} onNavigate={onNavigate} />
            {item.href === "/tasks" && openTasks > 0 && (
              <span className="tabular pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-faint">
                {openTasks}
              </span>
            )}
          </div>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-3">
        <NavLink {...settingsItem} onNavigate={onNavigate} />
        <div className="mt-2 flex items-center gap-3 px-3 py-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-raised font-display text-sm font-semibold text-accent-text">
            {(name || "You").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{name || "Your space"}</p>
            <p className="text-xs text-faint">Saved on this device</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 border-r border-line bg-surface/60 px-3 py-5 lg:block">
      <SidebarContent />
    </aside>
  );
}
