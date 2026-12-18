import * as React from "react";
import { X } from "lucide-react";

import { cn } from "../lib/utils";

const countFormat = new Intl.NumberFormat("pl-PL");

export function selectedLabel(count: number): string {
  const tens = count % 100;
  const units = count % 10;
  const shown = countFormat.format(count);
  if (count === 1) return "1 zaznaczony";
  if (units >= 2 && units <= 4 && (tens < 12 || tens > 14)) return `${shown} zaznaczone`;
  return `${shown} zaznaczonych`;
}

export interface FloatingBulkBarProps extends React.HTMLAttributes<HTMLDivElement> {
  count: number;
  onClear: () => void;
  countLabel?: (count: number) => string;
  clearLabel?: string;
}

function FloatingBulkBar({
  count,
  onClear,
  countLabel = selectedLabel,
  clearLabel = "Wyczyść zaznaczenie",
  className,
  children,
  ...props
}: FloatingBulkBarProps) {
  if (count <= 0) return null;
  return (
    <div
      aria-label="Akcje dla zaznaczonych"
      role="region"
      className={cn(
        "dark fixed bottom-6 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto whitespace-nowrap rounded-xl border bg-surface-3 py-1.5 pl-3.5 pr-1.5 font-semibold text-foreground shadow-modal",
        "animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none",
        className,
      )}
      {...props}
    >
      <span role="status" className="pr-1 tabular-nums">
        {countLabel(count)}
      </span>
      <span aria-hidden className="mx-1 h-5 w-px bg-border-strong" />
      {children}
      <span aria-hidden className="mx-1 h-5 w-px bg-border-strong" />
      <button
        type="button"
        aria-label={clearLabel}
        onClick={onClear}
        className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
      >
        <X aria-hidden />
      </button>
    </div>
  );
}

export { FloatingBulkBar };
