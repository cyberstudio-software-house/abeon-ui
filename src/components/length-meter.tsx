import * as React from "react";

import { cn } from "../lib/utils";

export type LengthMeterState = "empty" | "ok" | "near" | "over";

export interface LengthMeterLabels {
  count: (characters: number) => string;
  ok: string;
  near: string;
  over: string;
}

export interface LengthMeterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  text: string;
  /** Width the text has to fit in, in CSS pixels, e.g. 580 for a Google title. */
  limitPx: number;
  /** Canvas font the width is measured with, e.g. `20px Arial`. */
  font?: string;
  /** Share of the limit from which the text is "near" it. */
  nearAt?: number;
  labels?: Partial<LengthMeterLabels>;
}

/** Picks the Polish form for a count: 1 znak, 2 znaki, 5 znaków. */
export function polishPlural(count: number, one: string, few: string, many: string): string {
  const n = Math.abs(count);
  if (n === 1) return one;
  const tens = n % 100;
  const units = n % 10;
  return units >= 2 && units <= 4 && (tens < 10 || tens >= 20) ? few : many;
}

const DEFAULT_LABELS: LengthMeterLabels = {
  count: (n) => `${n} ${polishPlural(n, "znak", "znaki", "znaków")}`,
  ok: "mieści się",
  near: "blisko granicy",
  over: "może zostać ucięty",
};

let context: CanvasRenderingContext2D | null | undefined;

/** Rendered width of a text in a canvas font; an estimate from the font size where canvas is missing. */
export function measureTextWidth(text: string, font: string): number {
  if (context === undefined) {
    try {
      context = typeof document === "undefined" ? null : (document.createElement("canvas").getContext("2d") ?? null);
    } catch {
      context = null;
    }
  }
  if (context) {
    context.font = font;
    return context.measureText(text).width;
  }
  const size = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 16);
  return text.length * size * 0.5;
}

export function lengthState(width: number, limitPx: number, nearAt = 0.9): LengthMeterState {
  if (width <= 0) return "empty";
  if (width > limitPx) return "over";
  return width > limitPx * nearAt ? "near" : "ok";
}

/** Characters typed and how close the rendered width comes to a limit. Advises only, never blocks. */
const LengthMeter = React.forwardRef<HTMLDivElement, LengthMeterProps>(
  ({ text, limitPx, font = "14px Arial", nearAt = 0.9, labels, className, ...props }, ref) => {
    const copy = { ...DEFAULT_LABELS, ...labels };
    const width = React.useMemo(() => (text ? measureTextWidth(text, font) : 0), [text, font]);
    const state = lengthState(width, limitPx, nearAt);
    const count = copy.count(text.length);
    const verdict = state === "empty" ? null : copy[state];
    const label = verdict ? `${count}, ${verdict}` : count;

    return (
      <div
        ref={ref}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limitPx}
        aria-valuenow={Math.round(Math.min(width, limitPx))}
        aria-valuetext={label}
        data-state={state}
        className={cn("flex items-center gap-2 text-caption tabular-nums text-muted-foreground", className)}
        {...props}
      >
        <span aria-hidden className="relative h-1 w-full flex-1 overflow-hidden rounded-full bg-muted">
          <span
            className={cn("absolute inset-y-0 left-0 rounded-full", state === "over" ? "bg-warning" : "bg-success")}
            style={{ width: `${Math.min(100, (width / limitPx) * 100)}%` }}
          />
        </span>
        <span aria-hidden className="shrink-0">
          {count}
          {verdict && (
            <>
              {" · "}
              <span className={cn(state === "over" && "font-semibold text-warning-muted-foreground")}>{verdict}</span>
            </>
          )}
        </span>
      </div>
    );
  },
);
LengthMeter.displayName = "LengthMeter";

export { LengthMeter };
