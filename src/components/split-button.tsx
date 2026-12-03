import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu";

export interface SplitButtonAction {
  label: string;
  onSelect: () => void;
  variant?: "default" | "danger";
  disabled?: boolean;
}

export interface SplitButtonProps extends Omit<ButtonProps, "asChild"> {
  actions: SplitButtonAction[];
  menuLabel?: string;
  menuDisabled?: boolean;
}

const SplitButton = React.forwardRef<HTMLButtonElement, SplitButtonProps>(
  ({ actions, menuLabel = "Więcej opcji", menuDisabled = false, className, size = "sm", variant = "default", disabled, children, ...props }, ref) => {
    const firstDanger = actions.findIndex((action) => action.variant === "danger");
    return (
      <div className={cn("inline-flex", className)}>
        <Button ref={ref} size={size} variant={variant} disabled={disabled} className="flex-1 rounded-r-none" {...props}>
          {children}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size={size}
              variant={variant}
              disabled={menuDisabled || actions.every((action) => action.disabled)}
              aria-label={menuLabel}
              className="rounded-l-none border-l border-l-primary-foreground/30 px-2"
            >
              <ChevronDown className="h-4 w-4" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            {actions.map((action, index) => (
              <React.Fragment key={action.label}>
                {index === firstDanger && index > 0 && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  disabled={action.disabled}
                  onSelect={action.onSelect}
                  className={action.variant === "danger" ? "text-danger focus:text-danger" : undefined}
                >
                  {action.label}
                </DropdownMenuItem>
              </React.Fragment>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  },
);
SplitButton.displayName = "SplitButton";

export { SplitButton };
