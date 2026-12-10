"use client";

import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { useHydration, useStore } from "@/lib/store";

/** Wraps the whole app: handles the theme and loads your saved data. */
export function Providers({ children }: { children: React.ReactNode }) {
  const setReady = useHydration((s) => s.setReady);

  useEffect(() => {
    // Load saved data from the browser, then tell the app it's ready.
    Promise.resolve(useStore.persist.rehydrate()).then(setReady);
  }, [setReady]);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
}
