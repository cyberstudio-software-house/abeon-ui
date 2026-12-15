import * as React from "react";
import { cn } from "../lib/utils";
import { SearchInput } from "./input";

const countFormat = new Intl.NumberFormat("pl-PL");

export function resultsLabel(count: number): string {
  const tens = count % 100;
  const units = count % 10;
  const shown = countFormat.format(count);
  if (count === 1) return "1 wynik";
  if (units >= 2 && units <= 4 && (tens < 12 || tens > 14)) return `${shown} wyniki`;
  return `${shown} wyników`;
}

export interface FilterBarProps {
  search?: { value: string; onChange: (value: string) => void; placeholder?: string; label?: string };
  count?: number;
  countLabel?: (count: number) => string;
  end?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

function FilterBar({ search, count, countLabel = resultsLabel, end, children, className }: FilterBarProps) {
  return (
    <div role="search" className={cn("mb-4 flex flex-wrap items-center gap-2", className)}>
      {search && (
        <SearchInput
          compact
          value={search.value}
          onChange={(event) => search.onChange(event.target.value)}
          placeholder={search.placeholder ?? "Szukaj"}
          aria-label={search.label ?? search.placeholder ?? "Szukaj"}
          className="w-full sm:w-64"
        />
      )}
      {children}
      {count !== undefined && (
        <span className="text-body tabular-nums text-muted-foreground" aria-live="polite">
          {countLabel(count)}
        </span>
      )}
      {end && <div className="ml-auto flex items-center gap-2">{end}</div>}
    </div>
  );
}

export { FilterBar };
