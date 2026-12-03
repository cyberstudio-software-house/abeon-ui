import * as React from "react";
import { cn } from "../lib/utils";

export type PublishState = "published" | "changed" | "draft" | "scheduled";

const DEFAULT_LABELS: Record<PublishState, string> = {
  published: "opublikowane",
  changed: "zmiany w szkicu",
  draft: "szkic",
  scheduled: "zaplanowane",
};

const DOT: Record<PublishState, string> = {
  published: "bg-success",
  changed: "bg-warning",
  draft: "border border-muted-foreground",
  scheduled: "bg-primary",
};

export interface PublishStatusProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: PublishState;
  labels?: Partial<Record<PublishState, string>>;
}

const PublishStatus = React.forwardRef<HTMLSpanElement, PublishStatusProps>(
  ({ status, labels, className, children, ...props }, ref) => {
    const attention = status === "changed";
    return (
      <span
        ref={ref}
        data-status={status}
        className={cn(
          "inline-flex items-center gap-1.5 whitespace-nowrap text-caption",
          attention ? "rounded-md bg-warning-muted px-1.5 py-px text-warning-muted-foreground" : "text-muted-foreground",
          className,
        )}
        {...props}
      >
        <span aria-hidden className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT[status])} />
        {children ?? labels?.[status] ?? DEFAULT_LABELS[status]}
      </span>
    );
  },
);
PublishStatus.displayName = "PublishStatus";

export type LocaleState = "published" | "changed" | "draft" | "missing";

const LOCALE_DESCRIPTIONS: Record<LocaleState, string> = {
  published: "opublikowane",
  changed: "zmiany w szkicu",
  draft: "szkic",
  missing: "brak tłumaczenia",
};

export interface LocaleStatusProps extends React.HTMLAttributes<HTMLElement> {
  locale: string;
  state: LocaleState;
  href?: string;
  descriptions?: Partial<Record<LocaleState, string>>;
}

const LocaleStatus = React.forwardRef<HTMLElement, LocaleStatusProps>(
  ({ locale, state, href, descriptions, className, ...props }, ref) => {
    const description = descriptions?.[state] ?? LOCALE_DESCRIPTIONS[state];
    const code = locale.toUpperCase();
    const classes = cn(
      "inline-flex h-5 min-w-7 items-center justify-center rounded-md border px-1.5 text-2xs font-semibold",
      state === "published" && "border-transparent bg-muted-hover text-foreground",
      (state === "changed" || state === "draft") && "border-transparent bg-warning-muted text-warning-muted-foreground",
      state === "missing" && "border-dashed border-input text-muted-foreground",
      href && "transition-colors hover:border-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      className,
    );
    const label = `${code}: ${description}`;
    return href ? (
      <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} aria-label={label} title={label} className={classes} {...props}>
        {code}
      </a>
    ) : (
      <span ref={ref as React.Ref<HTMLSpanElement>} role="img" aria-label={label} title={label} className={classes} {...props}>
        {code}
      </span>
    );
  },
);
LocaleStatus.displayName = "LocaleStatus";

export { PublishStatus, LocaleStatus };
