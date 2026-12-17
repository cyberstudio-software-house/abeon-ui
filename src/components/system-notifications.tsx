import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { cn } from "../lib/utils";
import { IconButton } from "./icon-button";
import { Button } from "./button";
import { Progress } from "./progress";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
  X,
  Bell,
  Trash2,
} from "lucide-react";

export type NotificationType = "success" | "error" | "warning" | "info" | "loading";

export interface SystemNotification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  progress?: number;
  duration?: number; // ms, 0 = persistent
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissible?: boolean;
  createdAt: Date;
}

interface NotificationContextType {
  notifications: SystemNotification[];
  addNotification: (notification: Omit<SystemNotification, "id" | "createdAt">) => string;
  updateNotification: (id: string, updates: Partial<SystemNotification>) => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  setPaused: (paused: boolean) => void;
}

interface DismissTimer {
  remaining: number;
  start: number;
  handle?: ReturnType<typeof setTimeout>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function useSystemNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useSystemNotifications must be used within NotificationProvider");
  }
  return context;
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const timers = useRef(new Map<string, DismissTimer>());
  const paused = useRef(false);

  const removeNotification = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer?.handle) clearTimeout(timer.handle);
    timers.current.delete(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const startTimer = useCallback(
    (id: string, timer: DismissTimer) => {
      timer.start = Date.now();
      timer.handle = setTimeout(() => removeNotification(id), timer.remaining);
    },
    [removeNotification]
  );

  const setPaused = useCallback(
    (next: boolean) => {
      if (paused.current === next) return;
      paused.current = next;
      timers.current.forEach((timer, id) => {
        if (next) {
          if (timer.handle) clearTimeout(timer.handle);
          timer.handle = undefined;
          timer.remaining -= Date.now() - timer.start;
        } else {
          startTimer(id, timer);
        }
      });
    },
    [startTimer]
  );

  const addNotification = useCallback(
    (notification: Omit<SystemNotification, "id" | "createdAt">) => {
      const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newNotification: SystemNotification = {
        ...notification,
        id,
        createdAt: new Date(),
        dismissible: notification.dismissible ?? true,
      };

      setNotifications((prev) => [newNotification, ...prev]);

      const duration = notification.duration ?? (notification.type === "loading" ? 0 : 5000);
      if (duration > 0) {
        const timer: DismissTimer = { remaining: duration, start: Date.now() };
        timers.current.set(id, timer);
        if (!paused.current) startTimer(id, timer);
      }

      return id;
    },
    [startTimer]
  );

  const updateNotification = useCallback((id: string, updates: Partial<SystemNotification>) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n))
    );
  }, []);

  const clearAll = useCallback(() => {
    timers.current.forEach((timer) => timer.handle && clearTimeout(timer.handle));
    timers.current.clear();
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider
      value={{ notifications, addNotification, updateNotification, removeNotification, clearAll, setPaused }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

const notificationIcons: Record<NotificationType, React.ElementType> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
  loading: Loader2,
};

const notificationStyles: Record<NotificationType, { icon: string; bg: string; border: string }> = {
  success: {
    icon: "text-success-muted-foreground",
    bg: "bg-success/5",
    border: "border-success/20",
  },
  error: {
    icon: "text-danger-muted-foreground",
    bg: "bg-danger/5",
    border: "border-danger/20",
  },
  warning: {
    icon: "text-warning-muted-foreground",
    bg: "bg-warning/5",
    border: "border-warning/20",
  },
  info: {
    icon: "text-primary",
    bg: "bg-primary/5",
    border: "border-primary/20",
  },
  loading: {
    icon: "text-primary",
    bg: "bg-muted/50",
    border: "border-border",
  },
};

function NotificationItem({
  notification,
  onDismiss,
  dismissLabel,
}: {
  notification: SystemNotification;
  onDismiss: () => void;
  dismissLabel: string;
}) {
  const Icon = notificationIcons[notification.type];
  const styles = notificationStyles[notification.type];

  return (
    <div
      className={cn(
        "relative flex gap-3 p-3 rounded-lg border animate-fade-in transition-colors",
        styles.bg,
        styles.border
      )}
    >
      <div className={cn("flex-shrink-0 mt-0.5", styles.icon)}>
        <Icon
          aria-hidden
          className={cn("h-5 w-5", notification.type === "loading" && "animate-spin")}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-body font-medium">{notification.title}</p>
        {notification.message && (
          <p className="text-caption text-muted-foreground mt-0.5">{notification.message}</p>
        )}
        {notification.progress !== undefined && (
          <div className="mt-2">
            <Progress value={notification.progress} className="h-1.5" />
            <p className="text-caption text-muted-foreground mt-1">
              {Math.round(notification.progress)}% ukończone
            </p>
          </div>
        )}
        {notification.action && (
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0 mt-1 text-caption"
            onClick={notification.action.onClick}
          >
            {notification.action.label}
          </Button>
        )}
      </div>
      {notification.dismissible && (
        <IconButton
          variant="ghost"
          size="sm"
          className="flex-shrink-0 h-6 w-6 -mt-1 -mr-1"
          onClick={onDismiss}
          aria-label={dismissLabel}
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </IconButton>
      )}
    </div>
  );
}

export interface SystemNotificationPanelProps {
  dismissLabel?: string;
}

export function SystemNotificationPanel({ dismissLabel = "Zamknij powiadomienie" }: SystemNotificationPanelProps = {}) {
  const { notifications, removeNotification, clearAll, setPaused } = useSystemNotifications();
  const hovered = useRef(false);
  const focused = useRef(false);
  const sync = () => setPaused(hovered.current || focused.current);
  const isEmpty = notifications.length === 0;

  React.useEffect(() => {
    if (!isEmpty) return;
    hovered.current = false;
    focused.current = false;
    setPaused(false);
  }, [isEmpty, setPaused]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-96"
      onMouseEnter={() => {
        hovered.current = true;
        sync();
      }}
      onMouseLeave={() => {
        hovered.current = false;
        sync();
      }}
      onFocus={() => {
        focused.current = true;
        sync();
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        focused.current = false;
        sync();
      }}
    >
      {notifications.length > 0 && (
      <div className="bg-background border border-border rounded-xl shadow-lg overflow-hidden animate-fade-in">
        <div className="px-4 py-3 bg-muted/50 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-muted-foreground" aria-hidden />
            <span className="text-body font-medium">
              Powiadomienia ({notifications.length})
            </span>
          </div>
          {notifications.length > 1 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-caption text-muted-foreground"
              onClick={clearAll}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" aria-hidden />
              Wyczyść
            </Button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto p-3 space-y-2">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onDismiss={() => removeNotification(notification.id)}
              dismissLabel={dismissLabel}
            />
          ))}
        </div>
      </div>
      )}
    </div>
  );
}

export function useNotify() {
  const { addNotification, updateNotification, removeNotification } = useSystemNotifications();

  return {
    success: (title: string, message?: string, options?: Partial<SystemNotification>) =>
      addNotification({ type: "success", title, message, ...options }),

    error: (title: string, message?: string, options?: Partial<SystemNotification>) =>
      addNotification({ type: "error", title, message, duration: 8000, ...options }),

    warning: (title: string, message?: string, options?: Partial<SystemNotification>) =>
      addNotification({ type: "warning", title, message, duration: 6000, ...options }),

    info: (title: string, message?: string, options?: Partial<SystemNotification>) =>
      addNotification({ type: "info", title, message, ...options }),

    loading: (title: string, message?: string, options?: Partial<SystemNotification>) =>
      addNotification({ type: "loading", title, message, duration: 0, dismissible: false, ...options }),

    update: updateNotification,
    remove: removeNotification,
  };
}
