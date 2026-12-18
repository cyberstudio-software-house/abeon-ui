import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { Plus } from "lucide-react";

import { cn } from "../lib/utils";

const countFormat = new Intl.NumberFormat("pl-PL");

export interface SavedView {
  value: string;
  label: string;
  count?: number;
}

export interface SavedViewTabsProps {
  views: SavedView[];
  value: string;
  onValueChange: (value: string) => void;
  onSave?: () => void;
  saveLabel?: string;
  "aria-label"?: string;
  className?: string;
}

function SavedViewTabs({
  views,
  value,
  onValueChange,
  onSave,
  saveLabel = "Zapisz widok",
  "aria-label": ariaLabel = "Widoki",
  className,
}: SavedViewTabsProps) {
  return (
    <div className={cn("flex items-center gap-0.5 border-b", className)}>
      <ToggleGroupPrimitive.Root
        type="single"
        value={value}
        onValueChange={(next) => next && onValueChange(next)}
        aria-label={ariaLabel}
        className="flex min-w-0 items-center gap-0.5 overflow-x-auto"
      >
        {views.map((view) => (
          <ToggleGroupPrimitive.Item
            key={view.value}
            value={view.value}
            className={cn(
              "relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-t-md px-3 py-2 text-body font-semibold text-foreground-secondary transition-colors",
              "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              "data-[state=on]:text-foreground data-[state=on]:after:absolute data-[state=on]:after:inset-x-2 data-[state=on]:after:-bottom-px data-[state=on]:after:h-0.5 data-[state=on]:after:rounded-full data-[state=on]:after:bg-foreground",
            )}
          >
            {view.label}
            {view.count !== undefined && (
              <span className="rounded-full bg-muted px-1.5 text-2xs font-semibold tabular-nums text-muted-foreground">
                {countFormat.format(view.count)}
              </span>
            )}
          </ToggleGroupPrimitive.Item>
        ))}
      </ToggleGroupPrimitive.Root>
      {onSave && (
        <button
          type="button"
          onClick={onSave}
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-body font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&_svg]:size-3.5"
        >
          <Plus aria-hidden />
          {saveLabel}
        </button>
      )}
    </div>
  );
}

export { SavedViewTabs };
