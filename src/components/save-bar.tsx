import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./button";

export interface SaveBarProps {
  dirty: boolean;
  saving?: boolean;
  onSave: () => void;
  onDiscard?: () => void;
  message?: string;
  saveLabel?: string;
  discardLabel?: string;
  className?: string;
}

function SaveBar({
  dirty,
  saving = false,
  onSave,
  onDiscard,
  message = "Niezapisane zmiany",
  saveLabel = "Zapisz",
  discardLabel = "Odrzuć",
  className,
}: SaveBarProps) {
  return (
    <div
      data-state={dirty ? "open" : "closed"}
      aria-hidden={!dirty}
      inert={!dirty ? true : undefined}
      className={cn(
        "sticky bottom-0 z-20 -mx-1 mt-6 flex items-center gap-3 rounded-lg border bg-card px-4 py-3 shadow-lg transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none",
        "data-[state=closed]:pointer-events-none data-[state=closed]:translate-y-4 data-[state=closed]:opacity-0",
        className,
      )}
    >
      <span className="min-w-0 flex-1 text-body font-medium" role="status">
        {dirty ? message : ""}
      </span>
      {onDiscard && (
        <Button type="button" variant="ghost" size="sm" onClick={onDiscard} disabled={saving}>
          {discardLabel}
        </Button>
      )}
      <Button type="button" size="sm" onClick={onSave} disabled={saving} aria-busy={saving}>
        {saveLabel}
      </Button>
    </div>
  );
}

export interface SavedIndicatorProps {
  savedAt: number | Date | null | undefined;
  label?: string;
  duration?: number;
  className?: string;
}

function SavedIndicator({ savedAt, label = "Zapisano", duration = 1500, className }: SavedIndicatorProps) {
  const [visible, setVisible] = React.useState(false);
  const stamp = savedAt instanceof Date ? savedAt.getTime() : savedAt;
  React.useEffect(() => {
    if (!stamp) return;
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timer);
  }, [stamp, duration]);
  return (
    <span role="status" className={cn("inline-flex items-center gap-1 text-caption text-success-muted-foreground transition-opacity duration-150 motion-reduce:transition-none", visible ? "opacity-100" : "opacity-0", className)}>
      {visible && (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden />
          {label}
        </>
      )}
    </span>
  );
}

export { SaveBar, SavedIndicator };
