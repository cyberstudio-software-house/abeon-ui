import * as React from "react";
import { Check, Copy, KeyRound } from "lucide-react";

import { cn } from "../lib/utils";
import { Button } from "./button";

export interface OneTimeSecretProps {
  value: string;
  title?: React.ReactNode;
  hint?: React.ReactNode;
  copyLabel?: string;
  copiedLabel?: string;
  className?: string;
}

function OneTimeSecret({
  value,
  title = "Skopiuj teraz, później go nie zobaczysz",
  hint,
  copyLabel = "Kopiuj",
  copiedLabel = "Skopiowano",
  className,
}: OneTimeSecretProps) {
  const valueRef = React.useRef<HTMLElement>(null);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const selectValue = () => {
    const node = valueRef.current;
    const selection = node ? window.getSelection() : null;
    if (!node || !selection) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      selectValue();
    }
  };

  return (
    <div role="status" className={cn("grid gap-2 rounded-lg border border-warning/40 bg-warning-muted p-3 text-warning-muted-foreground", className)}>
      <p className="flex items-center gap-2 text-body font-semibold">
        <KeyRound aria-hidden className="h-4 w-4 shrink-0" />
        {title}
      </p>
      <div className="flex items-center gap-2">
        <code
          ref={valueRef}
          onClick={selectValue}
          className="min-w-0 flex-1 break-all rounded-md border border-border bg-card px-2.5 py-1.5 font-mono text-caption text-card-foreground"
        >
          {value}
        </code>
        <Button type="button" variant="outline" size="sm" onClick={copy} className="shrink-0">
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copied ? copiedLabel : copyLabel}
        </Button>
      </div>
      {hint && <p className="text-caption">{hint}</p>}
    </div>
  );
}
OneTimeSecret.displayName = "OneTimeSecret";

export { OneTimeSecret };
