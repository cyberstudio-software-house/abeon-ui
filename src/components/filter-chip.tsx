import * as React from "react";
import { Plus, X } from "lucide-react";

import { cn } from "../lib/utils";
import { Checkbox } from "./checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const countFormat = new Intl.NumberFormat("pl-PL");

export interface FilterChipOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterChipProps {
  label: string;
  options: FilterChipOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  valueLabel?: string;
  removeLabel?: string;
  className?: string;
}

function FilterChip({ label, options, value, onValueChange, valueLabel, removeLabel, className }: FilterChipProps) {
  const id = React.useId();
  const active = value.length > 0;
  const selected = options.filter((option) => value.includes(option.value));
  const summary =
    valueLabel ?? (selected.length > 2 ? `${selected.length} wybrane` : selected.map((option) => option.label).join(", "));
  const toggle = (option: string, checked: boolean) =>
    onValueChange(checked ? [...value, option] : value.filter((item) => item !== option));

  return (
    <div
      className={cn(
        "inline-flex h-7 items-center rounded-md border text-label font-semibold",
        active ? "border-transparent bg-primary-muted text-primary-muted-foreground" : "border-dashed border-border-strong text-foreground-secondary",
        className,
      )}
    >
      <Popover>
        <PopoverTrigger
          className="flex h-full items-center gap-1.5 rounded-md px-2.5 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5"
        >
          {!active && <Plus aria-hidden />}
          {label}
          {active && <span className="font-bold text-foreground">{summary}</span>}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 rounded-xl p-1.5 shadow-dropdown">
          <p id={id} className="px-2 py-1.5 text-2xs font-semibold text-muted-foreground">
            {label}
          </p>
          <ul aria-labelledby={id} className="flex flex-col">
            {options.map((option) => {
              const checked = value.includes(option.value);
              return (
                <li key={option.value}>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-body hover:bg-muted">
                    <Checkbox checked={checked} onCheckedChange={(state) => toggle(option.value, state === true)} />
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                    {option.count !== undefined && (
                      <span className="text-2xs tabular-nums text-muted-foreground">{countFormat.format(option.count)}</span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        </PopoverContent>
      </Popover>
      {active && (
        <button
          type="button"
          aria-label={removeLabel ?? `Usuń filtr: ${label}`}
          onClick={() => onValueChange([])}
          className="mr-1 grid size-5 place-items-center rounded transition-colors hover:bg-background/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3"
        >
          <X aria-hidden />
        </button>
      )}
    </div>
  );
}

export { FilterChip };
