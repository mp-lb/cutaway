import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SidebarItemProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
};

/** One table or query in the query view's list. */
export function SidebarItem({ active, onClick, children }: SidebarItemProps) {
  return (
    <button
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
        active ? "bg-secondary font-medium" : "hover:bg-muted",
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}
