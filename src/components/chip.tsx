import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../lib/utils";

interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {
  onRemove?: () => void;
  removeLabel?: string;
  variant?: "default" | "primary";
}

function Chip({ className, children, onRemove, removeLabel, variant = "default", ...props }: ChipProps) {
  const label = removeLabel ?? (typeof children === "string" ? `Usuń filtr: ${children}` : "Usuń");
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
        variant === "default" && "bg-secondary text-secondary-foreground",
        variant === "primary" && "bg-primary-muted text-primary-muted-foreground",
        className
      )}
      {...props}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={label}
          title={label}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="-mr-1 ml-0.5 grid h-5 w-5 place-items-center rounded transition-colors hover:bg-muted-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-3 w-3" aria-hidden />
        </button>
      )}
    </div>
  );
}

interface ChipsContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  onClearAll?: () => void;
  clearLabel?: string;
}

function ChipsContainer({ 
  className, 
  children, 
  onClearAll, 
  clearLabel = "Wyczyść wszystko",
  ...props 
}: ChipsContainerProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      {children}
      {onClearAll && React.Children.count(children) > 0 && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs text-foreground-muted hover:text-foreground transition-colors"
        >
          {clearLabel}
        </button>
      )}
    </div>
  );
}

export { Chip, ChipsContainer };
