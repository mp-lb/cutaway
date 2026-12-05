import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { cn } from "@/lib/utils";

type AppShellProps = {
  /** Switches between views within the current section. */
  tabs?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
};

const sections = [
  { to: "/", label: "Logic" },
  { to: "/database", label: "Database" },
];

/** The page frame: title, section links, page actions and the page itself. */
export function AppShell({ tabs, actions, children }: AppShellProps) {
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center gap-4 border-b px-4 py-2">
        <h1 className="font-heading text-lg font-medium">Cutaway 🍰</h1>
        <nav className="flex gap-1">
          {sections.map(({ to, label }) => (
            <NavLink
              className={({ isActive }) =>
                cn(
                  "rounded-full px-3 py-1 text-sm transition-colors",
                  isActive
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )
              }
              end={to === "/"}
              key={to}
              to={to}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        {tabs}
        <div className="ml-auto flex items-center gap-1">{actions}</div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
