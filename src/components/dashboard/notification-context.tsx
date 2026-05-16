import React, { createContext, useContext, useState, ReactNode } from "react";

export interface Notification {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
  description?: string;
  duration?: number; // ms
}

interface NotificationContextType {
  notifications: Notification[];
  notify: (notification: Omit<Notification, "id">) => void;
  remove: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotification must be used within NotificationProvider");
  return ctx;
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  function notify(notification: Omit<Notification, "id">) {
    const id = Math.random().toString(36).slice(2);
    setNotifications((prev) => [...prev, { ...notification, id }]);
    if (notification.duration !== 0) {
      setTimeout(() => remove(id), notification.duration || 4000);
    }
  }

  function remove(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <NotificationContext.Provider value={{ notifications, notify, remove }}>
      {children}
    </NotificationContext.Provider>
  );
}
