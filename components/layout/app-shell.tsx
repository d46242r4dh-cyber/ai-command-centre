"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar, SidebarContent } from "./sidebar";
import { Topbar } from "./topbar";
import { CommandPalette } from "./command-palette";

/** The frame around every page: sidebar, top bar and the page content. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh">
      <Sidebar />

      {/* Phone menu */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setDrawer(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <aside
            className="animate-pop absolute inset-y-0 left-0 w-[264px] border-r border-line bg-surface px-3 py-5"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setDrawer(true)} onSearch={() => setPalette(true)} />
        <main key={pathname} className="animate-rise mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </main>
      </div>

      <CommandPalette open={palette} setOpen={setPalette} />
    </div>
  );
}
