import * as React from "react";
import { Grid3X3, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { Button } from "../button";
import { cn } from "../../lib/utils";
import { prefetchHandlers } from "../../lib/prefetch";
import type { AppManifest, AppCategory } from "../../types/app-manifest";

export interface AppSwitcherProps {
  apps: AppManifest[];
  currentAppId: string;
  categories?: AppCategory[];
  triggerClassName?: string;
  /** Prefetch an application's page when its tile is hovered or focused. Default `true`. */
  prefetchOnHover?: boolean;
  className?: string;
  error?: string | null;
  onRetry?: () => void;
}

const DEFAULT_CATEGORIES: AppCategory[] = [
  { label: "Główne", appIds: ["suite", "crm", "cms", "ecommerce", "projects"] },
  { label: "Komunikacja", appIds: ["ai", "mailing", "helpdesk", "calendar"] },
  { label: "Finanse i logistyka", appIds: ["finance", "spedycja", "warehouse", "contracts"] },
  { label: "Zasoby", appIds: ["files", "knowledge", "hr", "cloud"] },
  { label: "Analiza i automatyzacja", appIds: ["analytics", "security", "marketing", "workflows", "configurator"] },
];

export function AppSwitcher({
  apps,
  currentAppId,
  categories,
  triggerClassName,
  prefetchOnHover = true,
  className,
  error,
  onRetry,
}: AppSwitcherProps) {
  const [open, setOpen] = React.useState(false);
  const knownCategories = categories ?? DEFAULT_CATEGORIES;
  const listed = new Set(knownCategories.flatMap((cat) => cat.appIds));
  const otherIds = apps.filter((app) => !listed.has(app.id)).map((app) => app.id);
  const resolvedCategories =
    otherIds.length > 0 ? [...knownCategories, { label: "Pozostałe", appIds: otherIds }] : knownCategories;
  const currentApp = apps.find((app) => app.id === currentAppId);
  const retry = error && onRetry && (
    <button
      type="button"
      onClick={onRetry}
      className="rounded-sm text-body font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      Spróbuj ponownie
    </button>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={currentApp ? `Aplikacja: ${currentApp.name}. Przełącz aplikację.` : "Przełącz aplikację"}
          className={cn("gap-2", triggerClassName)}
        >
          <Grid3X3 className="h-4 w-4" />
          {currentApp && (
            <span className="max-w-[12rem] truncate font-medium">{currentApp.name}</span>
          )}
          <ChevronDown className="h-3 w-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className={cn("w-[640px] p-0 shadow-dropdown border-border", className)}
      >
        <div className="px-4 py-3 border-b border-border">
          <h4 className="font-semibold text-body">Aplikacje</h4>
          <p className="text-caption text-muted-foreground">
            {currentApp ? `Jesteś w: ${currentApp.name}` : "Przełącz na wybraną aplikację"}
          </p>
        </div>
        <div className="p-3 max-h-[480px] overflow-y-auto">
          {apps.length === 0 && (
            <div className="px-3 py-6 text-center text-body text-muted-foreground">
              <p>{error ?? "Nie masz dostępu do żadnej innej aplikacji."}</p>
              {retry && <div className="mt-2">{retry}</div>}
            </div>
          )}
          {apps.length > 0 && error && (
            <div
              role="status"
              className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-caption text-muted-foreground"
            >
              <p>{error}</p>
              {retry}
            </div>
          )}
          {resolvedCategories.map((cat) => {
            const catApps = cat.appIds
              .map((id) => apps.find((a) => a.id === id))
              .filter((a): a is AppManifest => a !== undefined);
            if (catApps.length === 0) return null;
            return (
              <div key={cat.label} className="mb-3 last:mb-0">
                <p className="text-label font-medium text-muted-foreground px-1 mb-1.5">
                  {cat.label}
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {catApps.map((app) => {
                    const AppIcon = app.icon;
                    return (
                      <a
                        key={app.id}
                        {...(app.disabled
                          ? { "aria-disabled": true }
                          : {
                              href: app.url,
                              ...prefetchHandlers(app.url, prefetchOnHover),
                              onClick: () => setOpen(false),
                            })}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors group no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          app.disabled ? "cursor-default opacity-60" : "hover:bg-muted-hover",
                          app.id === currentAppId && "bg-primary-muted ring-1 ring-primary/20"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                            app.id === currentAppId
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted group-hover:bg-muted-hover"
                          )}
                        >
                          <AppIcon
                            aria-hidden
                            className={cn(
                              "h-5 w-5",
                              app.id !== currentAppId && "text-muted-foreground"
                            )}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-body font-medium leading-tight truncate">{app.name}</p>
                          <p className="text-2xs text-muted-foreground leading-tight truncate">
                            {app.description}
                          </p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
