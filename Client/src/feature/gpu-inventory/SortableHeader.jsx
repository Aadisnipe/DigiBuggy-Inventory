import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

export function SortableHeader({ column, children }) {
  const direction = column.getIsSorted();
  const Icon = direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ArrowUpDown;

  return (
    <button
      type="button"
      className="inline-flex items-center gap-1 font-medium transition-colors hover:text-foreground"
      onClick={() => column.toggleSorting(direction === "asc")}
      aria-label={`Sort by ${children}`}
    >
      {children}
      <Icon className={`size-3 ${direction ? "" : "opacity-40"}`} aria-hidden="true" />
    </button>
  );
}
