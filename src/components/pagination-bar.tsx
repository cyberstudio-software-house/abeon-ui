import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "../lib/utils";
import { Button } from "./button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

export interface PaginationBarProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
  pageSizeLabel?: string;
  totalLabel?: (total: number) => React.ReactNode;
  pageOfPagesLabel?: (page: number, totalPages: number) => React.ReactNode;
}

const defaultPageSizeOptions = [10, 25, 50, 100];

const PaginationBar = React.forwardRef<HTMLDivElement, PaginationBarProps>(
  (
    {
      page,
      pageSize,
      total,
      onPageChange,
      onPageSizeChange,
      pageSizeOptions = defaultPageSizeOptions,
      pageSizeLabel = "Pokaż:",
      totalLabel = (n) => `z ${n}`,
      pageOfPagesLabel = (p, tp) => `Strona ${p} z ${tp}`,
      className,
      ...props
    },
    ref,
  ) => {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const isFirstPage = page <= 1;
    const isLastPage = page >= totalPages;

    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center justify-between gap-4 py-2 text-body text-muted-foreground",
          className,
        )}
        {...props}
      >
        <div className="flex items-center gap-2">
          <span>{pageSizeLabel}</span>
          <Select
            value={String(pageSize)}
            onValueChange={(v) => {
              onPageSizeChange(Number(v));
              onPageChange(1);
            }}
          >
            <SelectTrigger className="h-8 w-[80px]" aria-label={pageSizeLabel}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span>{totalLabel(total)}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="sr-only sm:not-sr-only" role="status">{pageOfPagesLabel(page, totalPages)}</span>
          <Button
            variant="outline"
            size="sm"
            aria-disabled={isFirstPage || undefined}
            onClick={() => !isFirstPage && onPageChange(page - 1)}
            aria-label="Poprzednia strona"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-disabled={isLastPage || undefined}
            onClick={() => !isLastPage && onPageChange(page + 1)}
            aria-label="Następna strona"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </div>
    );
  },
);
PaginationBar.displayName = "PaginationBar";

export { PaginationBar };
