import { NavLink } from "react-router";
import { cn } from "@/lib/utils";

const views = [
  { to: "/database/design", label: "Design" },
  { to: "/database/query", label: "Query" },
];

/** Switches between designing the tables and querying their data. */
export function DatabaseTabs() {
  return (
    <nav aria-label="Database views" className="flex rounded-full border p-0.5">
      {views.map(({ to, label }) => (
        <NavLink
          className={({ isActive }) =>
            cn(
              "rounded-full px-3 py-0.5 text-sm transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )
          }
          key={to}
          to={to}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
