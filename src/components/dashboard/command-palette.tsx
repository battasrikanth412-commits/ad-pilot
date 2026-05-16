"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  BarChart3,
  Target,
  Lightbulb,
  Zap,
  Settings,
  FileDown,
  RefreshCw,
  Command,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface CommandItem {
  id: string;
  label: string;
  icon: React.ElementType;
  action: () => void;
  category: string;
  shortcut?: string;
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const commands: CommandItem[] = [
    {
      id: "dashboard",
      label: "Go to Dashboard",
      icon: BarChart3,
      action: () => router.push("/dashboard"),
      category: "Navigation",
      shortcut: "D",
    },
    {
      id: "campaigns",
      label: "View Campaigns",
      icon: Target,
      action: () => router.push("/dashboard/campaigns"),
      category: "Navigation",
      shortcut: "C",
    },
    {
      id: "insights",
      label: "View AI Insights",
      icon: Lightbulb,
      action: () => router.push("/dashboard/insights"),
      category: "Navigation",
      shortcut: "I",
    },
    {
      id: "optimizations",
      label: "View Optimizations",
      icon: Zap,
      action: () => router.push("/dashboard/optimizations"),
      category: "Navigation",
      shortcut: "O",
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      action: () => router.push("/dashboard/settings"),
      category: "Navigation",
      shortcut: "S",
    },
    {
      id: "export-csv",
      label: "Export Campaigns (CSV)",
      icon: FileDown,
      action: () => {
        window.open("/api/export/campaigns?format=csv", "_blank");
      },
      category: "Actions",
    },
    {
      id: "export-json",
      label: "Export Campaigns (JSON)",
      icon: FileDown,
      action: () => {
        window.open("/api/export/campaigns?format=json", "_blank");
      },
      category: "Actions",
    },
    {
      id: "sync",
      label: "Sync Google Ads Data",
      icon: RefreshCw,
      action: () => {
        fetch("/api/google/sync", { method: "POST" });
      },
      category: "Actions",
    },
    {
      id: "analyze",
      label: "Run AI Analysis",
      icon: Lightbulb,
      action: () => {
        fetch("/api/insights/generate", { method: "POST" });
      },
      category: "Actions",
    },
  ];

  const filtered = query
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.category.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  const grouped = filtered.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, CommandItem[]>
  );

  // Keyboard shortcut to open (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Focus input when opening
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Arrow key navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        filtered[selectedIndex].action();
        setOpen(false);
      }
    },
    [filtered, selectedIndex]
  );

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={() => setOpen(false)}
      />

      {/* Palette */}
      <div className="fixed top-[20%] left-1/2 -translate-x-1/2 z-50 w-full max-w-lg animate-fade-in-up">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/95 shadow-2xl shadow-black/50 overflow-hidden">
          {/* Search input */}
          <div className="flex items-center gap-3 px-4 border-b border-zinc-800/50">
            <Search className="w-4 h-4 text-zinc-500 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search commands..."
              className="flex-1 bg-transparent py-4 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDown}
            />
            <kbd className="hidden sm:inline px-2 py-0.5 text-[10px] text-zinc-600 bg-zinc-900 border border-zinc-800 rounded font-mono">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div className="max-h-80 overflow-y-auto p-2">
            {filtered.length === 0 && (
              <div className="py-8 text-center text-sm text-zinc-600">
                No commands found
              </div>
            )}

            {Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <div className="px-3 py-1.5 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
                  {category}
                </div>
                {items.map((item) => {
                  const globalIndex = filtered.indexOf(item);
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors ${
                        globalIndex === selectedIndex
                          ? "bg-indigo-500/10 text-indigo-300"
                          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                      }`}
                      onClick={() => {
                        item.action();
                        setOpen(false);
                      }}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.shortcut && (
                        <kbd className="px-1.5 py-0.5 text-[10px] text-zinc-600 bg-zinc-900 border border-zinc-800 rounded font-mono">
                          {item.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center gap-4 px-4 py-2.5 border-t border-zinc-800/50 text-[10px] text-zinc-600">
            <span className="flex items-center gap-1">
              <Command className="w-3 h-3" />K to toggle
            </span>
            <span>↑↓ navigate</span>
            <span>↵ select</span>
          </div>
        </div>
      </div>
    </>
  );
}
