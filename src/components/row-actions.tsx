import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { TooltipProvider } from "./tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export interface RowAction {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "danger";
  disabled?: boolean;
}

export interface RowActionsProps {
  edit?: { label: string; ariaLabel?: string; onClick?: () => void; link?: React.ReactElement };
  actions?: RowAction[];
  moreLabel?: string;
  itemLabel?: string;
}

function RowActions({
  edit,
  actions = [],
  itemLabel,
  moreLabel = itemLabel ? `Więcej akcji: ${itemLabel}` : "Więcej akcji",
}: RowActionsProps) {
  const visible = actions.filter(Boolean);
  const firstDanger = visible.findIndex(
    (action) => action.variant === "danger",
  );

  return (
    <TooltipProvider delayDuration={300}>
      <div
        data-row-actions=""
        className="flex shrink-0 items-center gap-0.5 transition-opacity duration-150 motion-reduce:transition-none [@media(hover:hover)]:[:is(tr,[data-row]):not(:hover):not(:focus-within)_&:not(:has([data-state=open]))]:opacity-0"
      >
        {edit &&
          (edit.link ? (
            <Button asChild variant="ghost" size="sm" className="px-2 text-muted-foreground hover:text-foreground">
              {React.cloneElement(edit.link, { "aria-label": edit.ariaLabel } as React.HTMLAttributes<HTMLElement>, edit.label)}
            </Button>
          ) : (
            <Button variant="ghost" size="sm" className="px-2 text-muted-foreground hover:text-foreground" aria-label={edit.ariaLabel} onClick={edit.onClick}>
              {edit.label}
            </Button>
          ))}
        {visible.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton size="sm" className="text-muted-foreground hover:text-foreground" aria-label={moreLabel}>
                <MoreHorizontal aria-hidden />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              {visible.map((action, index) => (
                <React.Fragment key={`${index}-${action.label}`}>
                  {index === firstDanger && index > 0 && (
                    <DropdownMenuSeparator />
                  )}
                  <DropdownMenuItem
                    disabled={action.disabled}
                    onSelect={action.onClick}
                    className={
                      action.variant === "danger"
                        ? "text-danger focus:text-danger"
                        : undefined
                    }
                  >
                    {action.icon && (
                      <span className="mr-2 flex h-4 w-4 items-center [&>svg]:h-4 [&>svg]:w-4">
                        {action.icon}
                      </span>
                    )}
                    {action.label}
                  </DropdownMenuItem>
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </TooltipProvider>
  );
}

export { RowActions };
