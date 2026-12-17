import * as React from "react";
import { X, ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Card, CardContent } from "./card";


export interface DetailPanelProps {
  open?: boolean;
  onClose?: () => void;
  /** Width on desktop (sm: breakpoint and up). Default 520px. */
  width?: string;
  /** Top offset for sticky shell (e.g. accommodate a topbar). Defaults to var(--topbar-height,56px). */
  topOffset?: string;
  /** Position. "right" (default) slides in from the right; "left" mirrors it. */
  side?: "right" | "left";
  className?: string;
  children: React.ReactNode;
  /** Disable the click-outside backdrop on small screens. */
  disableBackdrop?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

const DetailPanelTitleContext = React.createContext<string | undefined>(undefined);

export function DetailPanel({
  open = true,
  onClose,
  width = "520px",
  topOffset = "var(--topbar-height,56px)",
  side = "right",
  className,
  children,
  disableBackdrop = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: DetailPanelProps) {
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open || !onClose) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (window.matchMedia?.("(min-width: 1024px)").matches) return;
      onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <DetailPanelTitleContext.Provider value={titleId}>
      {!disableBackdrop && onClose && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={cn(
          "fixed bottom-0 z-30 w-full sm:w-[var(--detail-panel-width)] bg-card border-border overflow-y-auto shadow-xl animate-in duration-200",
          side === "right"
            ? "right-0 border-l slide-in-from-right"
            : "left-0 border-r slide-in-from-left",
          className
        )}
        style={
          {
            top: topOffset,
            ["--detail-panel-width" as string]: width,
          } as React.CSSProperties
        }
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : (ariaLabelledBy ?? titleId)}
      >
        {children}
      </aside>
    </DetailPanelTitleContext.Provider>
  );
}


export interface DetailHeaderProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  className?: string;
}

export function DetailHeader({
  icon,
  title,
  subtitle,
  badges,
  actions,
  onClose,
  closeLabel = "Zamknij",
  className,
}: DetailHeaderProps) {
  const titleId = React.useContext(DetailPanelTitleContext);
  return (
    <div
      className={cn(
        "sticky top-0 bg-card border-b border-border px-6 py-4 z-10",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {icon && (
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 [&_svg]:h-5 [&_svg]:w-5 [&_svg]:text-primary">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <h2 id={titleId} className="font-semibold text-lead truncate">{title}</h2>
            {subtitle && (
              <p className="text-caption text-muted-foreground truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {actions}
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onClose}
              aria-label={closeLabel}
            >
              <X className="h-4 w-4" aria-hidden />
            </Button>
          )}
        </div>
      </div>
      {badges && <div className="flex items-center gap-2 mt-3 flex-wrap">{badges}</div>}
    </div>
  );
}


export interface DetailSectionProps {
  icon?: React.ReactNode;
  title?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function DetailSection({
  icon,
  title,
  actions,
  className,
  children,
}: DetailSectionProps) {
  return (
    <Card className={className}>
      <CardContent className="p-4 space-y-3">
        {(title || icon || actions) && (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-body font-medium">
              {icon && (
                <span className="text-muted-foreground [&_svg]:h-4 [&_svg]:w-4">
                  {icon}
                </span>
              )}
              {title}
            </div>
            {actions && <div className="flex items-center gap-1">{actions}</div>}
          </div>
        )}
        {children}
      </CardContent>
    </Card>
  );
}


export interface DetailMetricGridProps {
  columns?: 2 | 3 | 4;
  className?: string;
  children: React.ReactNode;
}

export function DetailMetricGrid({
  columns = 2,
  className,
  children,
}: DetailMetricGridProps) {
  const gridCol =
    columns === 2 ? "grid-cols-2" : columns === 3 ? "grid-cols-3" : "grid-cols-4";
  return <div className={cn("grid gap-3", gridCol, className)}>{children}</div>;
}

export type DetailTrendDirection = "up" | "down" | "stable";

export interface DetailMetricProps {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  trend?: {
    direction: DetailTrendDirection;
    value?: React.ReactNode;
  };
  tone?: "default" | "danger" | "success" | "warning";
  className?: string;
}

export function DetailMetric({
  label,
  value,
  hint,
  trend,
  tone = "default",
  className,
}: DetailMetricProps) {
  const valueClass =
    tone === "danger"
      ? "text-danger-muted-foreground"
      : tone === "success"
      ? "text-success-muted-foreground"
      : tone === "warning"
      ? "text-warning-muted-foreground"
      : "text-foreground";

  return (
    <div className={className}>
      <p className="text-caption text-muted-foreground">{label}</p>
      <p className={cn("text-lg font-semibold", valueClass)}>{value}</p>
      {hint && <p className="text-2xs text-muted-foreground">{hint}</p>}
      {trend && (
        <div className="mt-1 text-caption">
          {trend.direction === "up" && (
            <span className="inline-flex items-center gap-0.5 text-success-muted-foreground font-medium">
              <ArrowUpRight className="h-3.5 w-3.5" />
              {trend.value}
            </span>
          )}
          {trend.direction === "down" && (
            <span className="inline-flex items-center gap-0.5 text-danger-muted-foreground font-medium">
              <ArrowDownRight className="h-3.5 w-3.5" />
              {trend.value}
            </span>
          )}
          {trend.direction === "stable" && (
            <span className="inline-flex items-center gap-0.5 text-muted-foreground">
              <Minus className="h-3.5 w-3.5" />
              {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  );
}


export interface DetailKeyValueProps {
  label: React.ReactNode;
  value: React.ReactNode;
  /** "row" (default) renders label and value side-by-side; "stacked" stacks them vertically. */
  layout?: "row" | "stacked";
  className?: string;
}

export function DetailKeyValue({
  label,
  value,
  layout = "row",
  className,
}: DetailKeyValueProps) {
  if (layout === "stacked") {
    return (
      <div className={className}>
        <p className="text-caption text-muted-foreground">{label}</p>
        <p className="text-body font-medium">{value}</p>
      </div>
    );
  }
  return (
    <div className={cn("flex items-center justify-between gap-3 text-body", className)}>
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}


export interface DetailBodyProps {
  className?: string;
  children: React.ReactNode;
}

export function DetailBody({ className, children }: DetailBodyProps) {
  return (
    <div className={cn("px-6 pt-4 pb-6 space-y-4", className)}>{children}</div>
  );
}
