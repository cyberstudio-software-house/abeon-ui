import * as React from "react";
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { cn } from "../lib/utils";

const numberFormat = new Intl.NumberFormat("pl-PL");
const compactFormat = new Intl.NumberFormat("pl-PL", { notation: "compact", maximumFractionDigits: 1 });

export interface TrendPoint {
  label: string;
  value: number;
  previous?: number;
  annotation?: string;
}

export interface TrendChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: TrendPoint[];
  summary: string;
  title?: string;
  height?: number;
  seriesLabel?: string;
  previousLabel?: string;
  formatValue?: (value: number) => string;
  formatAxis?: (value: number) => string;
  legend?: boolean;
}

interface TooltipBodyProps {
  active?: boolean;
  payload?: { payload: TrendPoint }[];
  seriesLabel: string;
  previousLabel: string;
  formatValue: (value: number) => string;
}

function TooltipBody({ active, payload, seriesLabel, previousLabel, formatValue }: TooltipBodyProps) {
  const point = active ? payload?.[0]?.payload : undefined;
  return (
    <div role="status" aria-live="polite">
      {point && (
        <div className="min-w-44 rounded-lg border border-border-strong bg-surface-elevated px-2.5 py-2 text-caption text-popover-foreground shadow-dropdown">
          <p className="mb-1 text-2xs font-semibold text-foreground-secondary">{point.label}</p>
          <p className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-sm bg-primary" />
            {seriesLabel}
            <span className="ml-auto pl-3 font-bold tabular-nums">{formatValue(point.value)}</span>
          </p>
          {point.previous !== undefined && (
            <p className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-sm bg-muted-foreground" />
              {previousLabel}
              <span className="ml-auto pl-3 font-bold tabular-nums">{formatValue(point.previous)}</span>
            </p>
          )}
          {point.annotation && <p className="mt-1 font-semibold text-success-muted-foreground">{point.annotation}</p>}
        </div>
      )}
    </div>
  );
}

const TrendChart = React.forwardRef<HTMLDivElement, TrendChartProps>(
  (
    {
      data,
      summary,
      title,
      height = 280,
      seriesLabel = "Ten okres",
      previousLabel = "Poprzedni",
      formatValue = (value) => numberFormat.format(value),
      formatAxis = (value) => compactFormat.format(value),
      legend = true,
      className,
      ...props
    },
    ref,
  ) => {
    const gradientId = `trend-${React.useId().replace(/:/g, "")}`;
    const hasPrevious = data.some((point) => point.previous !== undefined);
    return (
      <div ref={ref} className={cn("flex flex-col gap-2 text-caption", className)} {...props}>
        {legend && (
          <div aria-hidden className="flex items-center gap-3.5 text-foreground-secondary">
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-2.5 rounded-full bg-primary" />
              {seriesLabel}
            </span>
            {hasPrevious && (
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-2.5 rounded-full bg-muted-foreground" />
                {previousLabel}
              </span>
            )}
          </div>
        )}
        <div
          style={{ height }}
          className="w-full [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-surface]:rounded-md [&_.recharts-surface:focus-visible]:outline-none [&_.recharts-surface:focus-visible]:ring-2 [&_.recharts-surface:focus-visible]:ring-ring"
        >
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height }}>
            <ComposedChart
              data={data}
              accessibilityLayer
              title={title ?? summary}
              desc={summary}
              margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                minTickGap={48}
                tickMargin={8}
                fontSize={12}
              />
              <YAxis
                orientation="right"
                tickLine={false}
                axisLine={false}
                width={48}
                tickFormatter={formatAxis}
                fontSize={12}
              />
              <Tooltip
                cursor={{ stroke: "hsl(var(--border-strong))", strokeWidth: 1 }}
                content={<TooltipBody seriesLabel={seriesLabel} previousLabel={previousLabel} formatValue={formatValue} />}
                isAnimationActive={false}
              />
              {hasPrevious && (
                <Line
                  dataKey="previous"
                  name={previousLabel}
                  type="linear"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={false}
                  isAnimationActive={false}
                />
              )}
              <Area
                dataKey="value"
                name={seriesLabel}
                type="linear"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                activeDot={{ r: 4, stroke: "hsl(var(--card))", strokeWidth: 2, fill: "hsl(var(--primary))" }}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  },
);
TrendChart.displayName = "TrendChart";

export { TrendChart };
