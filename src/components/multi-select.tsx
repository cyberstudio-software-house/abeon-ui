import * as React from "react";
import { Anchor as PopoverAnchor } from "@radix-ui/react-popover";
import { Check, ChevronDown, X } from "lucide-react";

import { cn } from "../lib/utils";
import { Badge } from "./badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface MultiSelectProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "children"> {
  options: MultiSelectOption[];
  value: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  maxDisplay?: number;
}

const MultiSelect = React.forwardRef<HTMLButtonElement, MultiSelectProps>(
  (
    {
      options,
      value,
      onChange,
      placeholder = "Wybierz…",
      searchPlaceholder = "Szukaj…",
      emptyText = "Brak wyników.",
      disabled,
      maxDisplay = 3,
      className,
      onKeyDown,
      ...triggerProps
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");

    const toggle = (optionValue: string) => {
      if (value.includes(optionValue)) {
        onChange(value.filter((v) => v !== optionValue));
      } else {
        onChange([...value, optionValue]);
      }
    };

    const remove = (optionValue: string) => onChange(value.filter((v) => v !== optionValue));
    const removeLast = () => {
      if (value.length > 0) onChange(value.slice(0, -1));
    };

    const selected = value
      .map((v) => options.find((o) => o.value === v))
      .filter((o): o is MultiSelectOption => Boolean(o));
    const visible = selected.slice(0, maxDisplay);
    const overflow = selected.length - visible.length;

    return (
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (disabled) return;
          setOpen(next);
          if (!next) setSearch("");
        }}
      >
        <PopoverAnchor asChild>
          <div
            aria-disabled={disabled || undefined}
            className={cn(
              "flex min-h-9 w-full flex-wrap items-center gap-1 rounded-lg border border-input bg-background px-3 py-1.5 text-body ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
              disabled && "cursor-not-allowed opacity-50",
              className,
            )}
          >
            {visible.map((option) => (
              <Badge key={option.value} variant="secondary" className="min-w-0 gap-1 pr-0">
                <span className="min-w-0 truncate">{option.label}</span>
                <button
                  type="button"
                  aria-label={`Usuń ${option.label}`}
                  disabled={disabled}
                  className="-my-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm hover:bg-muted-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => remove(option.value)}
                >
                  <X aria-hidden="true" className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <PopoverTrigger asChild>
              <button
                {...triggerProps}
                ref={ref}
                type="button"
                role="combobox"
                aria-expanded={open}
                disabled={disabled}
                className="flex min-w-16 flex-1 cursor-pointer items-center gap-2 self-stretch text-left focus-visible:outline-none disabled:cursor-not-allowed"
                onKeyDown={(event) => {
                  onKeyDown?.(event);
                  if (!event.defaultPrevented && event.key === "Backspace") removeLast();
                }}
              >
                {selected.length === 0 ? (
                  <span className="min-w-0 truncate text-muted-foreground">{placeholder}</span>
                ) : overflow > 0 ? (
                  <Badge variant="secondary">
                    <span aria-hidden="true">+{overflow}</span>
                    <span className="sr-only">i {overflow} więcej</span>
                  </Badge>
                ) : null}
                <ChevronDown aria-hidden="true" className="ml-auto h-4 w-4 shrink-0 opacity-50" />
              </button>
            </PopoverTrigger>
          </div>
        </PopoverAnchor>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <Command>
            <CommandInput
              placeholder={searchPlaceholder}
              value={search}
              onValueChange={setSearch}
              onKeyDown={(event) => {
                if (event.key === "Backspace" && search === "") removeLast();
              }}
            />
            <CommandList>
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => {
                  const isSelected = value.includes(option.value);
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.label}
                      disabled={option.disabled}
                      onSelect={() => toggle(option.value)}
                    >
                      <div
                        aria-hidden="true"
                        className={cn(
                          "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                          isSelected ? "bg-primary text-primary-foreground" : "[&_svg]:invisible",
                        )}
                      >
                        <Check className="h-3 w-3" />
                      </div>
                      <span>{option.label}</span>
                      {isSelected && <span className="sr-only">, wybrano</span>}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  },
);
MultiSelect.displayName = "MultiSelect";

export { MultiSelect };
