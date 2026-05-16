import React from "react";
import { useNotification } from "./notification-context";
import { CheckCircle2, AlertTriangle, Info, XCircle } from "lucide-react";

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

export function Notifications() {
  const { notifications, remove } = useNotification();

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map((n) => {
        const Icon = icons[n.type];
        return (
          <div
            key={n.id}
            className={`flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg border bg-zinc-900/95 border-zinc-800 text-zinc-100 min-w-[260px] max-w-xs animate-fade-in-up ${
              n.type === "success"
                ? "border-emerald-600"
                : n.type === "error"
                ? "border-rose-600"
                : n.type === "warning"
                ? "border-yellow-500"
                : "border-indigo-600"
            }`}
            role="alert"
            aria-live="assertive"
          >
            <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{n.message}</div>
              {n.description && (
                <div className="text-xs text-zinc-400 mt-0.5 truncate">{n.description}</div>
              )}
            </div>
            <button
              onClick={() => remove(n.id)}
              className="ml-2 text-zinc-500 hover:text-zinc-300"
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
