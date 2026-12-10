import { CalendarDays, CheckSquare, Home, NotebookPen, Settings, Sparkles, Target } from "lucide-react";

/** The pages in the sidebar. Add a line here to add a page to the menu. */
export const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/assistant", label: "Assistant", icon: Sparkles },
];

export const settingsItem = { href: "/settings", label: "Settings", icon: Settings };
