import * as React from "react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";

import { cn } from "../lib/utils";

const percentFormat = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 1 });

export type StatTone = "positive" | "negative" | "neutral";

export interface StatDelta {
  value: number;
  suffix?: string;
  tone?: StatTone;
}

export function deltaLabel({ value, suffix = "%" }: StatDelta): string {
  if (value === 0) return "bez zmian";
  return `${value > 0 ? "wzrost" : "spadek"} o ${percentFormat.format(Math.abs(value))}${suffix}`;
}

function toneOf({ value, tone }: StatDelta): StatTone {
  return tone ?? (value > 0 ? "positive" : value < 0 ? "negative" : "neutral");
}

const TONE_PILL: Record<StatTone, string> = {
  positive: "bg-success-muted text-success-muted-foreground",
  negative: "bg-danger-muted text-danger-muted-foreground",
  neutral: "bg-muted text-muted-foreground",
};

const TONE_LINE: Record<StatTone, string> = {
  positive: "text-success-muted-foreground",
  negative: "text-danger-muted-foreground",
  neutral: "text-primary",
};

export function sparklinePath(values: number[], width: number, height: number): string {
  if (values.length < 2) return "";
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const step = width / (values.length - 1);
  return values
    .map((value, index) => {
      const x = index * step;
      const y = height - 1 - ((value - min) / range) * (height - 2);
      return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

export interface SparklineProps extends Omit<React.SVGProps<SVGSVGElement>, "values"> {
  values: number[];
  width?: number;
  height?: number;
}

function Sparkline({ values, width = 84, height = 28, className, ...props }: SparklineProps) {
  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      className={cn("shrink-0 overflow-visible", className)}
      {...props}
    >
      <path d={sparklinePath(values, width, height)} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export interface StatItemProps extends Omit<React.HTMLAttributes<HTMLElement>, "onSelect"> {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  delta?: StatDelta;
  caption?: React.ReactNode;
  trend?: number[];
  selected?: boolean;
  onSelect?: () => void;
}

const StatItem = React.forwardRef<HTMLElement, StatItemProps>(
  ({ label, value, icon, delta, caption, trend, selected, onSelect, className, ...props }, ref) => {
    const tone = delta ? toneOf(delta) : "neutral";
    const DeltaIcon = !delta || delta.value === 0 ? Minus : delta.value > 0 ? ArrowUp : ArrowDown;
    const content = (
      <>
        <span className="col-span-2 flex items-center gap-1.5 text-label text-foreground-secondary [&_svg]:size-4">
          {icon && <span aria-hidden className="text-muted-foreground">{icon}</span>}
          {label}
        </span>
        <span className="mt-1.5 font-display text-2xl font-semibold tabular-nums tracking-tight text-foreground">{value}</span>
        {trend && trend.length > 1 ? <Sparkline values={trend} className={cn("self-end", TONE_LINE[tone])} /> : <span />}
        {(delta || caption) && (
          <span className="col-span-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            {delta && (
              <span className={cn("inline-flex items-center gap-0.5 rounded-md px-1.5 text-2xs font-semibold tabular-nums", TONE_PILL[tone])}>
                <DeltaIcon aria-hidden className="size-3" />
                <span aria-hidden>
                  {delta.value === 0 ? "0" : percentFormat.format(Math.abs(delta.value))}
                  {delta.suffix ?? "%"}
                </span>
                <span className="sr-only">{deltaLabel(delta)}</span>
              </span>
            )}
            {caption && <span className="text-2xs text-muted-foreground">{caption}</span>}
          </span>
        )}
      </>
    );
    const classes = cn(
      "relative grid grid-cols-[1fr_auto] gap-x-2.5 gap-y-0.5 px-4 py-3.5 text-left",
      selected && "bg-gradient-to-b from-primary-muted to-transparent after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary",
      onSelect && "transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
      className,
    );
    return (
      <div role="listitem" className="min-w-0">
        {onSelect ? (
          <button
            ref={ref as React.Ref<HTMLButtonElement>}
            type="button"
            aria-pressed={!!selected}
            onClick={onSelect}
            className={cn(classes, "h-full w-full")}
            {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
          >
            {content}
          </button>
        ) : (
          <div ref={ref as React.Ref<HTMLDivElement>} className={cn(classes, "h-full")} {...props}>
            {content}
          </div>
        )}
      </div>
    );
  },
);
StatItem.displayName = "StatItem";

const COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  5: "sm:grid-cols-3 lg:grid-cols-5",
} as const;

export interface StatStripProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: keyof typeof COLUMNS;
}

const StatStrip = React.forwardRef<HTMLDivElement, StatStripProps>(({ columns, className, children, ...props }, ref) => {
  const count = (columns ?? Math.min(5, Math.max(2, React.Children.count(children)))) as keyof typeof COLUMNS;
  return (
    <div
      ref={ref}
      role="list"
      className={cn(
        "grid grid-cols-1 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm",
        "[&>*]:shadow-[-1px_-1px_0_0_hsl(var(--border))]",
        COLUMNS[count],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});
StatStrip.displayName = "StatStrip";

export { StatStrip, StatItem, Sparkline };
