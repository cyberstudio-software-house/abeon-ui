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
  savedMessage?: string;
  discardedMessage?: string;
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
  savedMessage = "Zmiany zapisane",
  discardedMessage = "Zmiany odrzucone",
  className,
}: SaveBarProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const statusRef = React.useRef<HTMLSpanElement>(null);
  const lastAction = React.useRef<"save" | "discard" | null>(null);
  const [closedMessage, setClosedMessage] = React.useState("");
  const wasDirty = React.useRef(dirty);

  React.useLayoutEffect(() => {
    if (wasDirty.current && !dirty) {
      setClosedMessage(lastAction.current === "discard" ? discardedMessage : lastAction.current === "save" ? savedMessage : "");
      if (rootRef.current?.contains(document.activeElement)) statusRef.current?.focus();
    }
    if (dirty) setClosedMessage("");
    wasDirty.current = dirty;
  }, [dirty, savedMessage, discardedMessage]);

  React.useEffect(() => {
    const root = document.documentElement;
    if (!dirty || !rootRef.current) return;
    root.style.setProperty("--app-shell-scroll-padding-bottom", `${rootRef.current.offsetHeight + 24}px`);
    return () => {
      root.style.removeProperty("--app-shell-scroll-padding-bottom");
    };
  }, [dirty]);

  return (
    <div
      ref={rootRef}
      data-state={dirty ? "open" : "closed"}
      className={cn(
        "sticky bottom-0 z-20 -mx-1 mt-6 flex items-center gap-3 rounded-lg border bg-card px-4 py-3 shadow-lg transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none",
        "data-[state=closed]:pointer-events-none data-[state=closed]:translate-y-4 data-[state=closed]:opacity-0",
        className,
      )}
    >
      <span ref={statusRef} tabIndex={-1} className="min-w-0 flex-1 text-body font-medium outline-none" role="status">
        {dirty ? message : closedMessage}
      </span>
      <div aria-hidden={!dirty} inert={!dirty ? true : undefined} className="flex items-center gap-3">
        {onDiscard && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              lastAction.current = "discard";
              onDiscard();
            }}
            disabled={saving}
          >
            {discardLabel}
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          onClick={() => {
            lastAction.current = "save";
            onSave();
          }}
          loading={saving}
        >
          {saveLabel}
        </Button>
      </div>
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
