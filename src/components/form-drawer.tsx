import * as React from "react";

import { cn } from "../lib/utils";
import { Button } from "./button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./sheet";
import { ConfirmDialog } from "./confirm-dialog";
import { Spinner } from "./spinner";

type FormDrawerSide = "right" | "left" | "top" | "bottom";
type FormDrawerSize = "sm" | "md" | "lg" | "xl";

const sizeClassesBySide: Record<FormDrawerSide, Record<FormDrawerSize, string>> = {
  right: {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
  },
  left: {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
  },
  top: {
    sm: "max-h-[40vh]",
    md: "max-h-[60vh]",
    lg: "max-h-[75vh]",
    xl: "max-h-[90vh]",
  },
  bottom: {
    sm: "max-h-[40vh]",
    md: "max-h-[60vh]",
    lg: "max-h-[75vh]",
    xl: "max-h-[90vh]",
  },
};

export interface FormDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  side?: FormDrawerSide;
  size?: FormDrawerSize;
  onCancel?: () => void;
  onSubmit?: () => void | Promise<void>;
  onError?: (error: unknown) => void;
  submitLabel?: string;
  cancelLabel?: string;
  errorLabel?: string;
  submitting?: boolean;
  dirty?: boolean;
  discardTitle?: string;
  discardDescription?: string;
  discardLabel?: string;
  keepEditingLabel?: string;
  footer?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  closeOnSubmit?: boolean;
  children: React.ReactNode;
}

const FormDrawer = ({
  open,
  onOpenChange,
  title,
  description,
  side = "right",
  size = "md",
  onCancel,
  onSubmit,
  onError,
  submitLabel = "Zapisz",
  cancelLabel = "Anuluj",
  errorLabel = "Nie zapisano zmian. Spróbuj ponownie.",
  submitting: submittingProp,
  dirty: dirtyProp,
  discardTitle = "Odrzucić zmiany?",
  discardDescription = "Wprowadzone zmiany nie zostaną zapisane.",
  discardLabel = "Odrzuć zmiany",
  keepEditingLabel = "Wróć do edycji",
  footer,
  className,
  bodyClassName,
  closeOnSubmit = true,
  children,
}: FormDrawerProps) => {
  const [internalSubmitting, setInternalSubmitting] = React.useState(false);
  const [internalDirty, setInternalDirty] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [confirmDiscard, setConfirmDiscard] = React.useState<(() => void) | null>(null);
  const submitting = submittingProp ?? internalSubmitting;
  const dirty = dirtyProp ?? internalDirty;

  React.useEffect(() => {
    if (!open) return;
    setInternalDirty(false);
    setFailed(false);
  }, [open]);

  const guardDiscard = (discard: () => void) => {
    if (submitting) return;
    if (dirty) {
      setConfirmDiscard(() => discard);
    } else {
      discard();
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (next) {
      onOpenChange(true);
    } else {
      guardDiscard(() => onOpenChange(false));
    }
  };

  const handleCancel = () => {
    guardDiscard(() => (onCancel ? onCancel() : onOpenChange(false)));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onSubmit || submitting) return;
    setFailed(false);
    try {
      const result = onSubmit();
      if (result instanceof Promise) {
        setInternalSubmitting(true);
        await result;
      }
      setInternalDirty(false);
      if (closeOnSubmit) onOpenChange(false);
    } catch (error) {
      setFailed(true);
      if (onError) {
        onError(error);
      } else {
        console.error("FormDrawer: onSubmit rejected", error);
      }
    } finally {
      setInternalSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side={side}
        className={cn(
          "flex flex-col gap-0 overflow-hidden p-0",
          sizeClassesBySide[side][size],
          className,
        )}
      >
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <SheetTitle>{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        <form
          onSubmit={handleSubmit}
          onInput={() => setInternalDirty(true)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className={cn("flex-1 overflow-y-auto px-6 py-4", bodyClassName)}>
            {failed && (
              <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger-muted p-3 text-body text-danger-muted-foreground">
                {errorLabel}
              </p>
            )}
            {children}
          </div>
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border">
            {footer ?? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={submitting}
                >
                  {cancelLabel}
                </Button>
                {onSubmit && (
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Spinner size="sm" tone="inherit" className="mr-2" />}
                    {submitLabel}
                  </Button>
                )}
              </>
            )}
          </div>
        </form>
      </SheetContent>
      <ConfirmDialog
        open={confirmDiscard !== null}
        onOpenChange={(next) => !next && setConfirmDiscard(null)}
        title={discardTitle}
        description={discardDescription}
        confirmLabel={discardLabel}
        cancelLabel={keepEditingLabel}
        variant="destructive"
        onConfirm={() => {
          const discard = confirmDiscard;
          setConfirmDiscard(null);
          setInternalDirty(false);
          discard?.();
        }}
      />
    </Sheet>
  );
};
FormDrawer.displayName = "FormDrawer";

export { FormDrawer };
