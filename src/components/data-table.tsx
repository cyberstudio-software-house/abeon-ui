import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import { Checkbox } from "./checkbox";
import { IconButton } from "./icon-button";
import { Button } from "./button";
import { TooltipProvider } from "./tooltip";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { cn } from "../lib/utils";
import {
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Columns3,
} from "lucide-react";

export interface DataTableColumn<T> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterAccessor?: (row: T) => string;
  /**
   * Value to sort this column by, when `accessorKey` is not it.
   *
   * A column that renders a `Badge`, a formatted date or a joined name has a cell that
   * is JSX and an `accessorKey` that may not exist at all. Sorting has to run on a value,
   * so this is the sort-side counterpart of `filterAccessor`.
   */
  sortAccessor?: (row: T) => string | number | Date | null | undefined;
  width?: string;
}

export interface DataTableRowAction<T> {
  label: string;
  icon?: React.ReactNode;
  onClick: (row: T) => void;
  variant?: "default" | "danger";
}

export type DataTableDensity = "compact" | "normal" | "comfortable";

export interface DataTablePagination {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export interface DataTableLabels {
  selectedCount?: (count: number) => string;
  columnsTooltip?: string;
  densityCompact?: string;
  densityNormal?: string;
  densityComfortable?: string;
  densityLabel?: string;
  actionsHeader?: string;
  emptyState?: string;
  pageSizeLabel?: string;
  pageSizeSeparator?: string;
  prevPageTooltip?: string;
  nextPageTooltip?: string;
  selectAllLabel?: string;
  selectRowLabel?: (id: string | number) => string;
  filterPlaceholder?: string;
  filterLabel?: (header: string) => string;
  rowActionsLabel?: (id: string | number) => string;
  pageLabel?: (page: number) => string;
  pageStatus?: (page: number, totalPages: number) => string;
  sortStatus?: (header: string, direction: "asc" | "desc") => string;
  resultsStatus?: (count: number) => string;
}

const defaultLabels: Required<DataTableLabels> = {
  selectedCount: (n) => `Zaznaczono: ${n}`,
  columnsTooltip: "Kolumny",
  densityCompact: "Zwarta",
  densityNormal: "Normalna",
  densityComfortable: "Przestronna",
  densityLabel: "Gęstość",
  actionsHeader: "Akcje",
  emptyState: "Brak danych",
  pageSizeLabel: "Pokaż:",
  pageSizeSeparator: "z",
  prevPageTooltip: "Poprzednia strona",
  nextPageTooltip: "Następna strona",
  selectAllLabel: "Zaznacz wszystkie",
  selectRowLabel: (id) => `Zaznacz wiersz ${id}`,
  filterPlaceholder: "filtruj…",
  filterLabel: (header) => `Filtruj: ${header}`,
  rowActionsLabel: (id) => `Więcej akcji: wiersz ${id}`,
  pageLabel: (page) => `Strona ${page}`,
  pageStatus: (page, totalPages) => `Strona ${page} z ${totalPages}`,
  sortStatus: (header, direction) => `Sortowanie: ${header}, ${direction === "asc" ? "rosnąco" : "malejąco"}`,
  resultsStatus: (count) => `Wyniki: ${count}`,
};

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  rowActions?: DataTableRowAction<T>[];
  quickAction?: {
    icon: React.ReactNode;
    label: string;
    onClick: (row: T) => void;
  };
  selectable?: boolean;
  onSelectionChange?: (selectedRows: T[]) => void;
  bulkActions?: React.ReactNode;
  pagination?: DataTablePagination;
  pageSizeOptions?: number[];
  density?: DataTableDensity;
  onDensityChange?: (density: DataTableDensity) => void;
  sortable?: boolean;
  showFilterRow?: boolean;
  onFilterChange?: (filters: Record<string, string>) => void;
  /**
   * Notified whenever the sort changes. The table still sorts its own rows — this is for
   * a caller that wants to sort server-side instead, exactly as `onFilterChange` is.
   * With `pagination` set the rows are one server page, so the table does not sort them.
   */
  onSortChange?: (columnId: string | null, direction: "asc" | "desc") => void;
  emptyState?: React.ReactNode;
  labels?: DataTableLabels;
  framed?: boolean;
}

/**
 * The value a column sorts by: its `sortAccessor` if it has one, otherwise the raw field
 * behind `accessorKey`.
 *
 * Never the rendered cell — `cell` returns JSX, and a column that renders a badge or a
 * formatted date would otherwise sort by "[object Object]".
 */
function sortValue<T>(
  column: DataTableColumn<T>,
  row: T,
): string | number | Date | null | undefined {
  if (column.sortAccessor) return column.sortAccessor(row);
  if (!column.accessorKey) return undefined;

  const raw = row[column.accessorKey];
  if (raw === null || raw === undefined) return undefined;
  if (typeof raw === "number" || typeof raw === "string") return raw;
  if (raw instanceof Date) return raw;

  return String(raw);
}

/**
 * Compare two present values, ascending.
 *
 * Strings go through `localeCompare` with `numeric: true`, so "Item 2" precedes "Item 10"
 * and Polish diacritics order the way a Polish reader expects — this platform's UI is
 * Polish and a plain `<` puts "Zawieszony" before "Ż" wrongly.
 */
function compareValues(
  left: string | number | Date,
  right: string | number | Date,
): number {
  if (left instanceof Date || right instanceof Date) {
    return Number(new Date(left as Date)) - Number(new Date(right as Date));
  }

  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return String(left).localeCompare(String(right), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function DataTable<T extends { id: string | number }>({
  data,
  columns,
  rowActions,
  quickAction,
  selectable = false,
  onSelectionChange,
  bulkActions,
  pagination,
  pageSizeOptions = [10, 25, 50, 100],
  density = "normal",
  onDensityChange,
  sortable = true,
  showFilterRow = false,
  onFilterChange,
  onSortChange,
  emptyState,
  labels,
  framed = false,
}: DataTableProps<T>) {
  const t = { ...defaultLabels, ...labels };

  const [selectedRows, setSelectedRows] = React.useState<Set<string | number>>(new Set());
  const [sortColumn, setSortColumn] = React.useState<string | null>(null);
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">("asc");
  const [visibleColumns, setVisibleColumns] = React.useState<Set<string>>(
    new Set(columns.map((c) => c.id))
  );
  const [filters, setFilters] = React.useState<Record<string, string>>({});
  const [announcement, setAnnouncement] = React.useState("");
  const filtersTouched = React.useRef(false);
  const lastPage = React.useRef(pagination?.page);

  const filteredData = React.useMemo(() => {
    if (!showFilterRow) return data;
    const activeFilters = Object.entries(filters).filter(
      ([, value]) => value.trim() !== "",
    );
    if (activeFilters.length === 0) return data;
    return data.filter((row) =>
      activeFilters.every(([columnId, raw]) => {
        const column = columns.find((c) => c.id === columnId);
        if (!column?.filterable) return true;
        const cellText = column.filterAccessor
          ? column.filterAccessor(row)
          : column.accessorKey
          ? String(row[column.accessorKey] ?? "")
          : "";
        return cellText.toLowerCase().includes(raw.trim().toLowerCase());
      }),
    );
  }, [data, columns, filters, showFilterRow]);

  /**
   * Sorted rows.
   *
   * **This did not exist until 2026-09-04.** `sortColumn` and `sortDirection` were set by
   * the header click and read by nothing except the arrow icon, so clicking a header
   * flipped the arrow and left the rows exactly where they were — with `sortable`
   * defaulting to `true`, every table in the platform advertised sorting and delivered
   * none. There was no `onSortChange` either, so a caller could not supply it.
   *
   * Sorted after filtering, so the two compose in the order a reader expects.
   */
  const displayData = React.useMemo(() => {
    if (!sortColumn || pagination) return filteredData;

    const column = columns.find((c) => c.id === sortColumn);
    if (!column || column.sortable === false || !sortable) return filteredData;

    const direction = sortDirection === "asc" ? 1 : -1;

    // A copy: `data` belongs to the caller and `Array.prototype.sort` mutates.
    return [...filteredData].sort((a, b) => {
      const left = sortValue(column, a);
      const right = sortValue(column, b);

      // Absent values sort last in **both** directions. Reversing them with the rest
      // would put the rows a user is least interested in at the top of a descending
      // sort, which is never what "sort by last used" is asked for.
      const leftMissing = left === null || left === undefined || left === "";
      const rightMissing = right === null || right === undefined || right === "";
      if (leftMissing && rightMissing) return 0;
      if (leftMissing) return 1;
      if (rightMissing) return -1;

      return compareValues(left, right) * direction;
    });
  }, [filteredData, columns, sortColumn, sortDirection, sortable, pagination]);

  React.useEffect(() => {
    const ids = new Set(data.map((row) => row.id));
    const kept = new Set([...selectedRows].filter((id) => ids.has(id)));
    if (kept.size === selectedRows.size) return;
    setSelectedRows(kept);
    onSelectionChange?.(data.filter((row) => kept.has(row.id)));
  }, [data]);

  React.useEffect(() => {
    if (filtersTouched.current) setAnnouncement(t.resultsStatus(filteredData.length));
  }, [filteredData.length, filters]);

  React.useEffect(() => {
    if (!pagination || lastPage.current === pagination.page) return;
    lastPage.current = pagination.page;
    setAnnouncement(t.pageStatus(pagination.page, Math.max(1, Math.ceil(pagination.total / pagination.pageSize))));
  }, [pagination?.page]);

  const handleFilterChange = (columnId: string, value: string) => {
    filtersTouched.current = true;
    setFilters((prev) => {
      const next = { ...prev, [columnId]: value };
      onFilterChange?.(next);
      return next;
    });
  };

  const densityClasses: Record<DataTableDensity, string> = {
    compact: "h-9 px-3 py-1.5 text-body",
    normal: "h-10 text-body",
    comfortable: "h-12 text-body",
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = new Set(displayData.map((row) => row.id));
      setSelectedRows(allIds);
      setAnnouncement(t.selectedCount(allIds.size));
      onSelectionChange?.(displayData);
    } else {
      setSelectedRows(new Set());
      setAnnouncement(t.selectedCount(0));
      onSelectionChange?.([]);
    }
  };

  const handleSelectRow = (id: string | number, checked: boolean) => {
    const newSelection = new Set(selectedRows);
    if (checked) {
      newSelection.add(id);
    } else {
      newSelection.delete(id);
    }
    setSelectedRows(newSelection);
    setAnnouncement(t.selectedCount(newSelection.size));
    onSelectionChange?.(data.filter((row) => newSelection.has(row.id)));
  };

  const handleSort = (column: DataTableColumn<T>) => {
    const next = sortColumn === column.id && sortDirection === "asc" ? "desc" : "asc";
    setSortColumn(column.id);
    setSortDirection(next);
    setAnnouncement(t.sortStatus(column.header, next));
    onSortChange?.(column.id, next);
  };

  const toggleColumn = (columnId: string, visible: boolean) => {
    const next = new Set(visibleColumns);
    if (visible) next.add(columnId);
    else if (next.size > 1) next.delete(columnId);
    setVisibleColumns(next);
  };

  const getSortIcon = (columnId: string) => {
    if (sortColumn !== columnId) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5" aria-hidden />
    ) : (
      <ArrowDown className="h-3.5 w-3.5" aria-hidden />
    );
  };

  const filteredColumns = columns.filter((col) => visibleColumns.has(col.id));
  const allSelected = displayData.length > 0 && selectedRows.size === displayData.length;
  const someSelected = selectedRows.size > 0 && selectedRows.size < displayData.length;
  const totalPages = pagination
    ? Math.ceil(pagination.total / pagination.pageSize)
    : 0;

  return (
    <TooltipProvider delayDuration={300}>
      <div className="space-y-4">
        <span role="status" className="sr-only">{announcement}</span>
        {(columns.length > 1 || selectedRows.size > 0 || onDensityChange) && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {selectedRows.size > 0 && (
                <>
                  <span className="text-body text-muted-foreground">
                    {t.selectedCount(selectedRows.size)}
                  </span>
                  {bulkActions}
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton variant="ghost" tooltip={t.columnsTooltip}>
                    <Columns3 className="h-4 w-4" aria-hidden />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {columns.map((column) => {
                    const visible = visibleColumns.has(column.id);
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={visible}
                        disabled={visible && visibleColumns.size === 1}
                        onSelect={(e) => e.preventDefault()}
                        onCheckedChange={(checked) => toggleColumn(column.id, checked === true)}
                      >
                        {column.header}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              {onDensityChange && (
                <Select
                  value={density}
                  onValueChange={(v) => onDensityChange(v as DataTableDensity)}
                >
                  <SelectTrigger className="w-32 h-8" aria-label={t.densityLabel}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">{t.densityCompact}</SelectItem>
                    <SelectItem value="normal">{t.densityNormal}</SelectItem>
                    <SelectItem value="comfortable">{t.densityComfortable}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
        )}

        <div data-framed={framed || undefined} className={cn("overflow-hidden", framed && "rounded-lg border border-border bg-card")}>
          <Table>
            <TableHeader className={framed ? "bg-muted/50" : undefined}>
              <TableRow className="hover:bg-transparent">
                {selectable && (
                  <TableHead className="w-12">
                    <Checkbox
                      checked={allSelected ? true : someSelected ? "indeterminate" : false}
                      onCheckedChange={(checked) => handleSelectAll(checked === true)}
                      aria-label={t.selectAllLabel}
                      className="data-[state=indeterminate]:bg-primary/50 data-[state=indeterminate]:text-primary-foreground"
                    />
                  </TableHead>
                )}
                {filteredColumns.map((column) => {
                  const canSort = column.sortable !== false && sortable;
                  return (
                    <TableHead
                      key={column.id}
                      style={{ width: column.width }}
                      className={densityClasses[density]}
                      aria-sort={
                        !canSort
                          ? undefined
                          : sortColumn !== column.id
                          ? "none"
                          : sortDirection === "asc"
                          ? "ascending"
                          : "descending"
                      }
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={() => handleSort(column)}
                          className="-mx-1 inline-flex select-none items-center gap-1 rounded-sm px-1 font-medium hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {column.header}
                          {getSortIcon(column.id)}
                        </button>
                      ) : (
                        column.header
                      )}
                    </TableHead>
                  );
                })}
                {(rowActions || quickAction) && (
                  <TableHead className="w-20 text-right">{t.actionsHeader}</TableHead>
                )}
              </TableRow>
              {showFilterRow && (
                <TableRow className="hover:bg-transparent">
                  {selectable && <TableHead className="w-12" />}
                  {filteredColumns.map((column) => (
                    <TableHead key={`filter-${column.id}`} className={density === "compact" ? "h-auto px-3 py-1" : "py-2"}>
                      {column.filterable ? (
                        <input
                          type="text"
                          value={filters[column.id] ?? ""}
                          onChange={(e) => handleFilterChange(column.id, e.target.value)}
                          placeholder={t.filterPlaceholder}
                          aria-label={t.filterLabel(column.header)}
                          className="h-7 w-full rounded-md border border-input bg-background px-3 text-caption font-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                        />
                      ) : null}
                    </TableHead>
                  ))}
                  {(rowActions || quickAction) && <TableHead className="w-20" />}
                </TableRow>
              )}
            </TableHeader>
            <TableBody>
              {displayData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={
                      filteredColumns.length +
                      (selectable ? 1 : 0) +
                      (rowActions || quickAction ? 1 : 0)
                    }
                    className="h-32 text-center"
                  >
                    {emptyState || (
                      <p className="text-muted-foreground">{t.emptyState}</p>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                displayData.map((row) => (
                  <TableRow
                    key={row.id}
                    className={cn(selectedRows.has(row.id) && "bg-primary-muted")}
                  >
                    {selectable && (
                      <TableCell className={densityClasses[density]}>
                        <Checkbox
                          checked={selectedRows.has(row.id)}
                          onCheckedChange={(checked) => handleSelectRow(row.id, !!checked)}
                          aria-label={t.selectRowLabel(row.id)}
                        />
                      </TableCell>
                    )}
                    {filteredColumns.map((column) => (
                      <TableCell key={column.id} className={densityClasses[density]}>
                        {column.cell
                          ? column.cell(row)
                          : column.accessorKey
                          ? String(row[column.accessorKey] ?? "")
                          : ""}
                      </TableCell>
                    ))}
                    {(rowActions || quickAction) && (
                      <TableCell className={cn(densityClasses[density], "text-right")}>
                        <div className="flex items-center justify-end gap-1">
                          {quickAction && (
                            <IconButton
                              variant="ghost"
                              size="sm"
                              tooltip={quickAction.label}
                              onClick={() => quickAction.onClick(row)}
                            >
                              {quickAction.icon}
                            </IconButton>
                          )}
                          {rowActions && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <IconButton variant="ghost" size="sm" aria-label={t.rowActionsLabel(row.id)}>
                                  <MoreHorizontal className="h-4 w-4" aria-hidden />
                                </IconButton>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {rowActions.map((action, index) => (
                                  <React.Fragment key={index}>
                                    {action.variant === "danger" && index > 0 && (
                                      <DropdownMenuSeparator />
                                    )}
                                    <DropdownMenuItem
                                      onClick={() => action.onClick(row)}
                                      className={cn(
                                        action.variant === "danger" &&
                                          "text-danger focus:text-danger"
                                      )}
                                    >
                                      {action.icon}
                                      {action.label}
                                    </DropdownMenuItem>
                                  </React.Fragment>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {pagination && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-body text-muted-foreground">
              <span>{t.pageSizeLabel}</span>
              <Select
                value={String(pagination.pageSize)}
                onValueChange={(v) => pagination.onPageSizeChange(Number(v))}
              >
                <SelectTrigger className="w-20 h-8" aria-label={t.pageSizeLabel}>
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
              <span>
                {t.pageSizeSeparator} {pagination.total}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <IconButton
                variant="ghost"
                onClick={() => pagination.page > 1 && pagination.onPageChange(pagination.page - 1)}
                aria-disabled={pagination.page <= 1 || undefined}
                tooltip={t.prevPageTooltip}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </IconButton>
              <div className="flex items-center gap-1 mx-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .slice(
                    Math.max(0, pagination.page - 3),
                    Math.min(totalPages, pagination.page + 2)
                  )
                  .map((page) => (
                    <Button
                      key={page}
                      variant={page === pagination.page ? "default" : "ghost"}
                      size="icon-sm"
                      aria-label={t.pageLabel(page)}
                      aria-current={page === pagination.page ? "page" : undefined}
                      onClick={() => pagination.onPageChange(page)}
                    >
                      {page}
                    </Button>
                  ))}
              </div>
              <IconButton
                variant="ghost"
                onClick={() => pagination.page < totalPages && pagination.onPageChange(pagination.page + 1)}
                aria-disabled={pagination.page >= totalPages || undefined}
                tooltip={t.nextPageTooltip}
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </IconButton>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
