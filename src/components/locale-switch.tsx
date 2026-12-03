import * as React from "react";
import { cn } from "../lib/utils";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

export interface LocaleSwitchProps {
  locales: string[];
  value: string;
  onValueChange: (locale: string) => void;
  label?: string;
  className?: string;
}

function LocaleSwitch({ locales, value, onValueChange, label = "Język", className }: LocaleSwitchProps) {
  const id = React.useId();
  if (locales.length < 2) return null;
  const select = (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger compact aria-label={label} className="w-20 uppercase">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {locales.map((locale) => (
          <SelectItem key={locale} value={locale} className="uppercase">
            {locale}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
  if (locales.length > 4) return <div className={className}>{select}</div>;
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span id={id} className="hidden text-body text-muted-foreground sm:inline">
        {label}:
      </span>
      <ToggleGroup
        type="single"
        size="sm"
        variant="outline"
        value={value}
        onValueChange={(next) => next && onValueChange(next)}
        aria-labelledby={id}
        className="hidden gap-0 sm:flex"
      >
        {locales.map((locale) => (
          <ToggleGroupItem
            key={locale}
            value={locale}
            className="px-2.5 uppercase first:rounded-r-none last:rounded-l-none data-[state=on]:bg-muted-hover data-[state=on]:text-foreground [&:not(:first-child)]:-ml-px [&:not(:first-child):not(:last-child)]:rounded-none"
          >
            {locale}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="sm:hidden">{select}</div>
    </div>
  );
}

export { LocaleSwitch };
