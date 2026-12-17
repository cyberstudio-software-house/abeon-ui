import * as React from "react";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "../lib/utils";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface DateRangePickerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "children"> {
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  placeholder?: string;
  align?: "start" | "center" | "end";
  numberOfMonths?: number;
}

const formatLabel = (range: DateRange | undefined) => {
  if (!range?.from) return null;
  if (!range.to) return format(range.from, "PPP", { locale: pl });
  return `${format(range.from, "PPP", { locale: pl })} – ${format(range.to, "PPP", { locale: pl })}`;
};

const DateRangePicker = React.forwardRef<HTMLButtonElement, DateRangePickerProps>(
  (
    {
      value,
      onChange,
      placeholder = "Wybierz zakres dat",
      className,
      align = "start",
      numberOfMonths = 2,
      ...triggerProps
    },
    ref,
  ) => {
    const label = formatLabel(value);
    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            {...triggerProps}
            ref={ref}
            type="button"
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !label && "text-muted-foreground",
              className,
            )}
          >
            <CalendarIcon aria-hidden="true" className="mr-2 h-4 w-4 shrink-0" />
            <span className="min-w-0 truncate">{label ?? placeholder}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align={align}>
          <Calendar
            mode="range"
            selected={value}
            onSelect={onChange}
            numberOfMonths={numberOfMonths}
            defaultMonth={value?.from}
            autoFocus
          />
        </PopoverContent>
      </Popover>
    );
  },
);
DateRangePicker.displayName = "DateRangePicker";

export { DateRangePicker };
export type { DateRange };
