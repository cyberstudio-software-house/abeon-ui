import * as React from "react";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";

import { cn } from "../lib/utils";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface DatePickerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "children"> {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  align?: "start" | "center" | "end";
  fromDate?: Date;
  toDate?: Date;
}

const dateBounds = (fromDate?: Date, toDate?: Date) => [
  ...(fromDate ? [{ before: fromDate }] : []),
  ...(toDate ? [{ after: toDate }] : []),
];

const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      placeholder = "Wybierz datę",
      className,
      align = "start",
      fromDate,
      toDate,
      ...triggerProps
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            {...triggerProps}
            ref={ref}
            type="button"
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !value && "text-muted-foreground",
              className,
            )}
          >
            <CalendarIcon aria-hidden="true" className="mr-2 h-4 w-4 shrink-0" />
            <span className="min-w-0 truncate">{value ? format(value, "PPP", { locale: pl }) : placeholder}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align={align}>
          <Calendar
            mode="single"
            selected={value}
            onSelect={(date) => {
              onChange?.(date);
              setOpen(false);
            }}
            defaultMonth={value}
            startMonth={fromDate}
            endMonth={toDate}
            disabled={dateBounds(fromDate, toDate)}
            autoFocus
          />
        </PopoverContent>
      </Popover>
    );
  },
);
DatePicker.displayName = "DatePicker";

export { DatePicker, dateBounds };
