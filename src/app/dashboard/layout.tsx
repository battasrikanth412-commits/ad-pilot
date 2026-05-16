import Sidebar from "@/components/dashboard/sidebar";
import CommandPalette from "@/components/dashboard/command-palette";
import { NotificationProvider } from "@/components/dashboard/notification-context";
import { Notifications } from "@/components/dashboard/notifications";

  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NotificationProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-background bg-grid">
          {children}
        </main>
        <CommandPalette />
        <Notifications />
      </div>
    </NotificationProvider>
  );
}
