import * as React from "react";
import { Bell } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { Button } from "../button";
import { cn } from "../../lib/utils";
import type { NotificationItem, NotificationColorVariant } from "../../types/notification-item";

export interface NotificationCenterProps {
  notifications: NotificationItem[];
  unreadCount: number;
  onRead: (id: string) => void;
  onReadAll: () => void;
  notificationsPageUrl?: string;
  className?: string;
}

const variantColors: Record<NotificationColorVariant, string> = {
  success: "bg-success-muted text-success-muted-foreground",
  warning: "bg-warning-muted text-warning-muted-foreground",
  danger: "bg-danger-muted text-danger-muted-foreground",
  primary: "bg-primary-muted text-primary",
};

const pluralRules = new Intl.PluralRules("pl-PL");

const unreadPhrase: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: "nowe powiadomienie",
  few: "nowe powiadomienia",
};

export function unreadLabel(count: number): string {
  return `${count} ${unreadPhrase[pluralRules.select(count)] ?? "nowych powiadomień"}`;
}

export function NotificationCenter({
  notifications,
  unreadCount,
  onRead,
  onReadAll,
  notificationsPageUrl,
  className,
}: NotificationCenterProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn("relative", className)}
          aria-label={unreadCount > 0 ? `Powiadomienia, nieprzeczytane: ${unreadCount}` : "Powiadomienia"}
        >
          <Bell className="h-4 w-4" aria-hidden />
          {unreadCount > 0 && (
            <span
              aria-hidden
              className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-2xs font-medium text-destructive-foreground"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[280px] p-0"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h4 className="font-semibold text-body">Powiadomienia</h4>
          {unreadCount > 0 && (
            <span className="text-label text-primary font-medium">{unreadLabel(unreadCount)}</span>
          )}
        </div>
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-body text-muted-foreground">
              Brak powiadomień
            </div>
          ) : (
            notifications.map((item) => {
              const ItemIcon = item.icon;
              const Entry = item.href ? "a" : "button";
              return (
                <Entry
                  key={item.id}
                  {...(item.href ? { href: item.href } : { type: "button" as const })}
                  onClick={() => onRead(item.id)}
                  className={cn(
                    "flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted-hover/50 transition-colors cursor-pointer border-b border-border last:border-0 no-underline text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    !item.read && "bg-primary-muted/30"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      variantColors[item.colorVariant]
                    )}
                  >
                    <ItemIcon className="h-4 w-4" aria-hidden />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-body font-medium">{item.title}</p>
                    <p className="text-caption text-muted-foreground line-clamp-2">{item.message}</p>
                    <p className="text-caption text-muted-foreground mt-0.5">{item.time}</p>
                  </div>
                </Entry>
              );
            })
          )}
        </div>
        <div className="border-t border-border p-2 flex flex-col gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center text-caption"
            disabled={unreadCount === 0}
            onClick={onReadAll}
          >
            Oznacz wszystkie jako przeczytane
          </Button>
          {notificationsPageUrl && (
            <a
              href={notificationsPageUrl}
              className="flex items-center justify-center w-full rounded-lg px-3 py-2 text-label font-medium text-primary hover:bg-primary-muted transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Zobacz wszystkie
            </a>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
