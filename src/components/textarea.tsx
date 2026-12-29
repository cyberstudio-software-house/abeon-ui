import * as React from "react";

import { cn } from "../lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Smaller control for dense forms: no minimum height beyond `rows`, tighter padding. */
  compact?: boolean;
  /** `inline`: no border until hover or focus, for editing text in place; takes the font of its context or of `className`. */
  variant?: "default" | "inline";
  /** Grows with its content instead of scrolling. On by default for `variant="inline"`. */
  autoGrow?: boolean;
}

const fieldSizing = () => typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("field-sizing", "content");

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, compact, variant = "default", autoGrow, rows, onInput, value, ...props }, ref) => {
    const inner = React.useRef<HTMLTextAreaElement | null>(null);
    const grow = autoGrow ?? variant === "inline";
    const inline = variant === "inline";

    const fit = React.useCallback(() => {
      const element = inner.current;
      if (!grow || !element || fieldSizing()) return;
      element.style.height = "auto";
      element.style.height = `${element.scrollHeight}px`;
    }, [grow]);

    React.useLayoutEffect(fit, [fit, value]);

    const setRef = (element: HTMLTextAreaElement | null) => {
      inner.current = element;
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    };

    return (
      <textarea
        className={cn(
          inline
            ? "block w-full resize-none rounded-md border border-transparent bg-transparent px-1 py-0.5 placeholder:text-muted-foreground hover:border-input focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive"
            : "flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-body ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive",
          compact && !inline && "min-h-0 px-2.5 py-1.5",
          grow && "overflow-hidden [field-sizing:content]",
          className,
        )}
        ref={setRef}
        rows={rows ?? (grow ? 1 : undefined)}
        value={value}
        onInput={(event) => {
          fit();
          onInput?.(event);
        }}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
