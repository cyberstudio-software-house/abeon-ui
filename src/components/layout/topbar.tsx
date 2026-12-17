import React, { useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Grid3X3,
  Menu,
  Clock,
  ArrowRight,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { prefetchHandlers } from "../../lib/prefetch";
import type { AppManifest, AppCategory } from "../../types/app-manifest";
import type { NotificationItem } from "../../types/notification-item";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../dropdown-menu";

export interface TopbarUser {
  name: string;
  email: string;
  initials: string;
}

export interface TopbarProps {
  apps: AppManifest[];
  currentAppId: string;
  /** Why the list is empty, when it is empty because something failed rather than because there is nothing. */
  appsError?: string | null;
  onAppsRetry?: () => void;
  appCategories?: AppCategory[];
  notifications: NotificationItem[];
  /** Why the list is empty, when it is empty because loading failed. */
  notificationsError?: string | null;
  onNotificationsRetry?: () => void;
  unreadCount: number;
  user: TopbarUser;
  sidebarCollapsed: boolean;
  onNotificationRead: (id: string) => void;
  onNotificationReadAll: () => void;
  onSignOut: () => void;
  onSearch?: (query: string) => void;
  /** Opens the app's search, usually the command palette. When given, the search buttons call it instead of opening the built-in field. */
  onSearchOpen?: () => void;
  onMenuOpen?: () => void;
  notificationsPageUrl?: string;
  profileUrl?: string;
  settingsUrl?: string;
  /** Prefetch an application's page when its tile is hovered or focused. Default `true`. */
  prefetchOnHover?: boolean;
  className?: string;
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const defaultCategories: AppCategory[] = [
  { label: "Wszystkie", appIds: [] },
];

function getVariantColors(variant: NotificationItem["colorVariant"]): string {
  switch (variant) {
    case "success":
      return "bg-success-muted text-success-muted-foreground";
    case "warning":
      return "bg-warning-muted text-warning-muted-foreground";
    case "danger":
      return "bg-danger-muted text-danger-muted-foreground";
    case "primary":
    default:
      return "bg-primary-muted text-primary-muted-foreground";
  }
}

export function Topbar({
  apps,
  currentAppId,
  appCategories,
  appsError = null,
  onAppsRetry,
  notifications,
  notificationsError = null,
  onNotificationsRetry,
  unreadCount,
  user,
  sidebarCollapsed,
  onNotificationRead,
  onNotificationReadAll,
  onSignOut,
  onSearch,
  onSearchOpen,
  onMenuOpen,
  notificationsPageUrl,
  profileUrl,
  settingsUrl,
  prefetchOnHover = true,
  className,
}: TopbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const desktopSearchClass =
    "hidden md:flex items-center gap-2 h-9 w-80 rounded-md border border-input bg-transparent px-3 text-body text-muted-foreground hover:bg-muted-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const mobileIconButtonClass =
    "inline-flex md:hidden items-center justify-center rounded-lg h-8 w-8 text-foreground hover:bg-muted-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const categories = appCategories && appCategories.length > 0 ? appCategories : defaultCategories;
  const currentApp = apps.find((app) => app.id === currentAppId);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearch?.(e.target.value);
  };

  const getAppsForCategory = (category: AppCategory): AppManifest[] => {
    if (category.appIds.length === 0) {
      return apps;
    }
    return apps.filter((app) => category.appIds.includes(app.id));
  };

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-30 flex h-topbar items-center gap-2 md:gap-4 border-b border-border bg-background px-3 md:px-4 transition-[left] duration-200 motion-reduce:transition-none",
        "left-0 md:left-sidebar",
        sidebarCollapsed && "md:left-sidebar-collapsed",
        className
      )}
    >
      <button
        type="button"
        className={mobileIconButtonClass}
        onClick={onMenuOpen}
        aria-label="Otwórz menu"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      {onSearchOpen ? (
        <button type="button" onClick={onSearchOpen} className={desktopSearchClass}>
          <Search className="h-4 w-4 shrink-0" aria-hidden />
          <span className="flex-1 text-left">Szukaj...</span>
        </button>
      ) : (
        <Popover open={searchOpen} onOpenChange={setSearchOpen}>
          <PopoverTrigger asChild>
            <button type="button" className={desktopSearchClass}>
              <Search className="h-4 w-4 shrink-0" aria-hidden />
              <span className="flex-1 text-left">Szukaj...</span>
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-96 p-0" sideOffset={8}>
            <div className="border-b border-border">
              <div className="flex items-center px-3">
                <Search className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden />
                <input
                  type="search"
                  aria-label="Szukaj"
                  placeholder="Szukaj..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="flex-1 bg-transparent py-3 px-3 text-body placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-sm"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSearchOpen(false);
                  }}
                />
              </div>
            </div>
            <div className="p-3 text-body text-muted-foreground text-center">
              Zacznij pisać, aby wyszukać...
            </div>
          </PopoverContent>
        </Popover>
      )}

      <div className="flex-1" />

      {onSearchOpen ? (
        <button type="button" onClick={onSearchOpen} className={mobileIconButtonClass} aria-label="Szukaj">
          <Search className="h-5 w-5" aria-hidden />
        </button>
      ) : (
        <Popover>
          <PopoverTrigger asChild>
            <button type="button" className={mobileIconButtonClass} aria-label="Szukaj">
              <Search className="h-5 w-5" aria-hidden />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72 p-0" sideOffset={8}>
            <div className="border-b border-border">
              <div className="flex items-center px-3">
                <Search className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden />
                <input
                  type="search"
                  aria-label="Szukaj"
                  placeholder="Szukaj..."
                  onChange={(e) => onSearch?.(e.target.value)}
                  className="flex-1 bg-transparent py-3 px-3 text-body placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-sm"
                  autoFocus
                />
              </div>
            </div>
            <div className="p-3 text-body text-muted-foreground text-center">
              Zacznij pisać, aby wyszukać...
            </div>
          </PopoverContent>
        </Popover>
      )}

      <Popover>
        <PopoverTrigger asChild>
          <button
            aria-label={currentApp ? `Aplikacja: ${currentApp.name}. Przełącz aplikację.` : "Przełącz aplikację"}
            className="hidden md:flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-body text-foreground hover:bg-muted-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Grid3X3 className="h-4 w-4" />
            {currentApp && (
              <span className="max-w-[12rem] truncate font-medium">{currentApp.name}</span>
            )}
            <ChevronDown className="h-3 w-3" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[640px] p-0" sideOffset={8}>
          <div className="px-4 py-3 border-b border-border">
            <h4 className="font-semibold text-body">Aplikacje</h4>
            <p className="text-caption text-muted-foreground">
              {currentApp ? `Jesteś w: ${currentApp.name}` : "Przełącz na wybraną aplikację"}
            </p>
          </div>
          <div className="p-3 max-h-[480px] overflow-y-auto">
            {apps.length === 0 && (
              <div className="px-3 py-6 text-center text-body text-muted-foreground">
                <p>{appsError ?? "Nie masz dostępu do żadnej innej aplikacji."}</p>
                {appsError && onAppsRetry && (
                  <button
                    type="button"
                    onClick={onAppsRetry}
                    className={cn("mt-2 rounded-sm text-body font-medium text-foreground underline underline-offset-4", focusRing)}
                  >
                    Spróbuj ponownie
                  </button>
                )}
              </div>
            )}
            {categories.map((category) => {
              const categoryApps = getAppsForCategory(category);
              if (categoryApps.length === 0) return null;
              return (
                <div key={category.label} className="mb-3 last:mb-0">
                  <p className="text-2xs font-semibold text-muted-foreground px-1 mb-1.5">
                    {category.label}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {categoryApps.map((app) => {
                      const AppIcon = app.icon;
                      const isActive = app.id === currentAppId;
                      return (
                        <a
                          key={app.id}
                          href={app.url}
                          {...prefetchHandlers(app.url, prefetchOnHover)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted-hover group",
                            focusRing,
                            isActive && "bg-primary/10 ring-1 ring-primary/20"
                          )}
                        >
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                              isActive ? "bg-primary text-primary-foreground" : "bg-muted group-hover:bg-muted-hover"
                            )}
                          >
                            <AppIcon
                              aria-hidden
                              className={cn("h-4 w-4", !isActive && "text-muted-foreground")}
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

      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="relative inline-flex items-center justify-center rounded-lg h-8 w-8 text-foreground hover:bg-muted-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="sr-only">{unreadCount > 0 ? `Powiadomienia, nieprzeczytane: ${unreadCount}` : "Powiadomienia"}</span>
            <Bell className="h-4 w-4" aria-hidden />
            {unreadCount > 0 && (
              <span aria-hidden className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-2xs font-semibold text-destructive-foreground">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 p-0" sideOffset={8}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h4 className="font-semibold text-body">Powiadomienia</h4>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onNotificationReadAll}
                className={cn("rounded-sm text-label text-primary font-medium hover:underline", focusRing)}
              >
                Oznacz wszystkie
              </button>
            )}
          </div>
          <div className="max-h-[300px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-body text-muted-foreground">
                <p>{notificationsError ?? "Brak powiadomień"}</p>
                {notificationsError && onNotificationsRetry && (
                  <button
                    type="button"
                    onClick={onNotificationsRetry}
                    className={cn("mt-2 rounded-sm text-body font-medium text-foreground underline underline-offset-4", focusRing)}
                  >
                    Spróbuj ponownie
                  </button>
                )}
              </div>
            ) : (
              notifications.map((notification) => {
                const NotifIcon = notification.icon;
                const colorClass = getVariantColors(notification.colorVariant);
                const Entry = notification.href ? "a" : "button";
                return (
                  <Entry
                    key={notification.id}
                    {...(notification.href ? { href: notification.href } : { type: "button" as const })}
                    onClick={() => onNotificationRead(notification.id)}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3 text-left cursor-pointer border-b border-border last:border-0 transition-colors no-underline text-foreground",
                      focusRing,
                      "focus-visible:ring-inset",
                      notification.read ? "hover:bg-muted-hover/30" : "hover:bg-muted-hover/50 bg-muted-hover/10"
                    )}
                  >
                    <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", colorClass)}>
                      <NotifIcon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-body font-medium">{notification.title}</p>
                      <p className="text-caption text-muted-foreground truncate">{notification.message}</p>
                      <p className="text-2xs text-muted-foreground mt-1 flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" />
                        {notification.time}
                      </p>
                    </div>
                  </Entry>
                );
              })
            )}
          </div>
          {notificationsPageUrl && (
            <div className="border-t border-border p-2">
              <a
                href={notificationsPageUrl}
                className={cn("flex items-center justify-center gap-2 w-full rounded-lg px-3 py-2 text-body font-medium text-primary hover:bg-primary/10 transition-colors", focusRing)}
              >
                Zobacz wszystkie powiadomienia
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          )}
        </PopoverContent>
      </Popover>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-1 md:gap-2 px-1 md:px-2 rounded-lg hover:bg-muted-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div aria-hidden className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-muted text-body font-medium text-primary-muted-foreground">
              {user.initials}
            </div>
            <span className="sr-only">{`Menu użytkownika: ${user.name}`}</span>
            <ChevronDown className="h-3 w-3 hidden md:block text-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <p className="text-body font-medium">{user.name}</p>
              <p className="text-caption text-muted-foreground">{user.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {profileUrl && (
            <DropdownMenuItem asChild>
              <a href={profileUrl} className="flex items-center cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                Profil
              </a>
            </DropdownMenuItem>
          )}
          {settingsUrl && (
            <DropdownMenuItem asChild>
              <a href={settingsUrl} className="flex items-center cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                Moje preferencje
              </a>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={onSignOut}
            className="flex items-center cursor-pointer text-danger focus:text-danger"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Wyloguj
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
