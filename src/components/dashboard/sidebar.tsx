"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Megaphone,
  BrainCircuit,
  History,
  Settings,
  Zap,
  HelpCircle,
  LogOut,
  ChevronLeft,
  Search,
} from "lucide-react";
import { useState, useEffect } from "react";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Campaigns", href: "/dashboard/campaigns", icon: Megaphone },
  { label: "AI Insights", href: "/dashboard/insights", icon: BrainCircuit },
  { label: "Optimizations", href: "/dashboard/optimizations", icon: History },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [clerkLoaded, setClerkLoaded] = useState(false);
  const [ClerkUI, setClerkUI] = useState<{
    UserButton: React.ComponentType<{ afterSignOutUrl?: string; appearance?: object }>;
    useUser: () => { user: { fullName?: string | null; firstName?: string | null; primaryEmailAddress?: { emailAddress: string } } | null | undefined };
  } | null>(null);

  useEffect(() => {
    // Dynamically import Clerk components only if configured
    const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    if (clerkKey && clerkKey.startsWith("pk_")) {
      import("@clerk/nextjs").then((mod) => {
        setClerkUI({
          UserButton: mod.UserButton,
          useUser: mod.useUser,
        });
        setClerkLoaded(true);
      }).catch(() => {
        // Clerk not available
      });
    }
  }, []);

  return (
    <aside
      className={`sidebar flex flex-col h-screen sticky top-0 border-r border-zinc-800/50 bg-zinc-950/50 transition-all duration-300 ${
        collapsed ? "w-[72px]" : "w-[260px]"
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-zinc-800/50">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 flex-shrink-0">
            <Zap className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight animate-fade-in">
              Ad<span className="text-indigo-400">Pilot</span>
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <ChevronLeft
            className={`w-4 h-4 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Search */}
      {!collapsed && (
        <div className="px-4 py-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 text-sm">
            <Search className="w-4 h-4 flex-shrink-0" />
            <span className="text-xs">Search...</span>
            <kbd className="ml-auto text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? "active" : ""} ${collapsed ? "justify-center !px-3" : ""}`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-3 py-4 border-t border-zinc-800/50 space-y-1">
        <button className={`sidebar-link w-full ${collapsed ? "justify-center !px-3" : ""}`}>
          <HelpCircle className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Help & Support</span>}
        </button>
        {!clerkLoaded && (
          <button className={`sidebar-link w-full text-red-400/70 hover:text-red-400 ${collapsed ? "justify-center !px-3" : ""}`}>
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Log Out</span>}
          </button>
        )}
      </div>

      {/* User section */}
      <div className={`px-4 py-3 border-t border-zinc-800/50 flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
        {clerkLoaded && ClerkUI ? (
          <ClerkUserSection collapsed={collapsed} ClerkUI={ClerkUI} />
        ) : (
          <>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              SM
            </div>
            {!collapsed && (
              <div className="animate-fade-in overflow-hidden">
                <p className="text-sm font-medium truncate">Sarah Mitchell</p>
                <p className="text-xs text-zinc-500 truncate">Growth Plan</p>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

// Separate component for Clerk user section to use hooks
function ClerkUserSection({
  collapsed,
  ClerkUI,
}: {
  collapsed: boolean;
  ClerkUI: {
    UserButton: React.ComponentType<{ afterSignOutUrl?: string; appearance?: object }>;
    useUser: () => { user: { fullName?: string | null; firstName?: string | null; primaryEmailAddress?: { emailAddress: string } } | null | undefined };
  };
}) {
  const { user } = ClerkUI.useUser();
  const displayName = user?.fullName || user?.firstName || "User";

  return (
    <>
      <ClerkUI.UserButton
        afterSignOutUrl="/"
        appearance={{
          elements: {
            avatarBox: "w-8 h-8",
          },
        }}
      />
      {!collapsed && user && (
        <div className="animate-fade-in overflow-hidden">
          <p className="text-sm font-medium truncate">{displayName}</p>
          <p className="text-xs text-zinc-500 truncate">
            {user.primaryEmailAddress?.emailAddress || "Free Plan"}
          </p>
        </div>
      )}
    </>
  );
}
