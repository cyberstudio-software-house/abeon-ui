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
          aria-label="Powiadomienia"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-2xs font-medium flex items-center justify-center">
              {unreadCount}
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
            <span className="text-label text-primary font-medium">{unreadCount} nowe</span>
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
                    "flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted-hover/50 transition-colors cursor-pointer border-b border-border last:border-0 no-underline text-foreground",
                    !item.read && "bg-primary-muted/30"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      variantColors[item.colorVariant]
                    )}
                  >
                    <ItemIcon className="h-4 w-4" />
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
              className="flex items-center justify-center w-full rounded-lg px-3 py-2 text-label font-medium text-primary hover:bg-primary-muted transition-colors no-underline"
            >
              Zobacz wszystkie
            </a>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
