import * as React from "react";
import { cn } from "../lib/utils";
import { Label } from "./label";

export interface FieldProps {
  /** Id of the control, so the label points at it. */
  id: string;
  label: React.ReactNode;
  /** One short line under the control, for what the label alone does not say. */
  hint?: React.ReactNode;
  error?: string | null;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** A label, a control and its message, laid out tightly for dense forms. */
function Field({ id, label, hint, error, required, className, children }: FieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const control = React.isValidElement<Record<string, unknown>>(children)
    ? React.cloneElement(children, {
        ...(error && { "aria-invalid": true }),
        ...(required && { "aria-required": true }),
        "aria-describedby":
          [children.props["aria-describedby"], hint ? hintId : null, error ? errorId : null]
            .filter(Boolean)
            .join(" ") || undefined,
      })
    : children;
  return (
    <div className={cn("grid gap-1", className)}>
      <Label htmlFor={id} className="text-label font-medium text-foreground-secondary">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-danger">
            *
          </span>
        )}
      </Label>
      {control}
      {hint && (
        <p id={hintId} className="text-caption text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export { Field };
