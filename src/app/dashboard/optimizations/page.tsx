"use client";

import Header from "@/components/dashboard/header";
import { useOptimizations } from "@/lib/hooks";
import { formatCurrency } from "@/lib/utils";
import {
  History,
  AlertTriangle,
  Target,
  TrendingDown,
  DollarSign,
  CheckCircle,
  Clock,
  Undo2,
  Zap,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { SkeletonPage } from "@/components/dashboard/skeletons";

const typeConfig: Record<
  string,
  { icon: React.ElementType; label: string; color: string; bg: string }
> = {
  keyword_pause: {
    icon: AlertTriangle,
    label: "Keyword Pause",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  negative_keyword: {
    icon: Target,
    label: "Negative Keyword",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
  },
  bid_adjust: {
    icon: TrendingDown,
    label: "Bid Adjustment",
    color: "text-sky-400",
    bg: "bg-sky-500/10",
  },
  budget_realloc: {
    icon: DollarSign,
    label: "Budget Reallocation",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
};

const statusConfig: Record<
  string,
  { icon: React.ElementType; label: string; className: string }
> = {
  applied: {
    icon: CheckCircle,
    label: "Applied",
    className: "badge-active",
  },
  pending: {
    icon: Clock,
    label: "Pending",
    className: "badge-paused",
  },
  reverted: {
    icon: Undo2,
    label: "Reverted",
    className: "badge-ended",
  },
};

export default function OptimizationsPage() {
  const {
    optimizations,
    isLoading,
    applyOptimization,
    revertOptimization,
  } = useOptimizations();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  if (isLoading) {
    return (
      <>
        <Header title="Optimizations" subtitle="Track all AI-recommended changes" />
        <SkeletonPage />
      </>
    );
  }

  const totalSavings = optimizations
    .filter((o: { status: string }) => o.status === "applied")
    .reduce((sum: number, o: { savings: number }) => sum + o.savings, 0);

  const pendingCount = optimizations.filter(
    (o: { status: string }) => o.status === "pending"
  ).length;

  const appliedCount = optimizations.filter(
    (o: { status: string }) => o.status === "applied"
  ).length;

  const handleApply = async (id: string) => {
    setActionLoading(id);
    try {
      await applyOptimization(id);
    } catch {
      // Error handled in hook
    }
    setActionLoading(null);
  };

  const handleRevert = async (id: string) => {
    setActionLoading(id);
    try {
      await revertOptimization(id);
    } catch {
      // Error handled in hook
    }
    setActionLoading(null);
  };

  return (
    <>
      <Header
        title="Optimizations"
        subtitle="Track all AI-recommended changes applied to your campaigns"
      />
      <div className="p-8 space-y-6 bg-gradient-radial">
        {/* Summary stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="card p-6 card-glow stat-card accent-emerald animate-fade-in-up">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-emerald-400">
              {formatCurrency(totalSavings)}
            </div>
            <p className="text-sm text-zinc-500 mt-1">Total Savings/Month</p>
          </div>

          <div className="card p-6 card-glow stat-card accent-indigo animate-fade-in-up delay-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div className="text-3xl font-bold">{appliedCount}</div>
            <p className="text-sm text-zinc-500 mt-1">Applied Optimizations</p>
          </div>

          <div className="card p-6 card-glow stat-card accent-amber animate-fade-in-up delay-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-amber-400">{pendingCount}</div>
            <p className="text-sm text-zinc-500 mt-1">Pending Approval</p>
          </div>
        </div>

        {/* Optimization timeline */}
        <div className="card card-glow overflow-hidden animate-fade-in-up delay-300">
          <div className="p-6 pb-0">
            <div className="flex items-center gap-3">
              <History className="w-5 h-5 text-zinc-400" />
              <h3 className="font-semibold">Optimization History</h3>
            </div>
            <p className="text-xs text-zinc-500 mt-1 ml-8">
              All changes made to your campaigns, newest first
            </p>
          </div>

          <div className="p-6 space-y-4">
            {optimizations.map(
              (
                opt: {
                  id: string;
                  type: string;
                  action: string;
                  target: string;
                  status: string;
                  savings: number;
                  appliedAt: string | null;
                  createdAt: string;
                },
                i: number
              ) => {
                const type = typeConfig[opt.type] || typeConfig.keyword_pause;
                const status = statusConfig[opt.status] || statusConfig.pending;
                const TypeIcon = type.icon;
                const StatusIcon = status.icon;
                const date = new Date(
                  opt.appliedAt || opt.createdAt
                ).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <div
                    key={opt.id}
                    className="flex items-start gap-4 p-4 rounded-xl hover:bg-zinc-800/30 transition-colors group animate-fade-in"
                    style={{ animationDelay: `${(i + 3) * 80}ms` }}
                  >
                    {/* Timeline dot */}
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={`w-10 h-10 rounded-xl ${type.bg} flex items-center justify-center flex-shrink-0`}
                      >
                        <TypeIcon className={`w-5 h-5 ${type.color}`} />
                      </div>
                      {i < optimizations.length - 1 && (
                        <div className="w-px h-8 bg-zinc-800" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-semibold ${type.color}`}>
                          {type.label}
                        </span>
                        <span className="text-xs text-zinc-600">·</span>
                        <span className="text-xs text-zinc-600">{date}</span>
                      </div>
                      <p className="text-sm font-medium">{opt.action}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">{opt.target}</p>
                    </div>

                    {/* Right side */}
                    <div className="text-right flex-shrink-0 flex flex-col items-end gap-2">
                      <span className={`badge ${status.className} text-[11px]`}>
                        <StatusIcon className="w-3 h-3" />
                        {status.label}
                      </span>
                      <div className="text-sm font-bold text-emerald-400">
                        +{formatCurrency(opt.savings)}
                        <span className="text-xs text-zinc-600 font-normal">
                          /mo
                        </span>
                      </div>
                      {opt.status === "applied" && (
                        <button
                          className="text-[11px] text-zinc-600 hover:text-red-400 transition-colors flex items-center gap-1 opacity-0 group-hover:opacity-100"
                          onClick={() => handleRevert(opt.id)}
                          disabled={actionLoading === opt.id}
                        >
                          {actionLoading === opt.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <>
                              <Undo2 className="w-3 h-3" /> Revert
                            </>
                          )}
                        </button>
                      )}
                      {opt.status === "pending" && (
                        <button
                          className="btn-primary !py-1 !px-3 !text-[11px] !rounded-lg flex items-center gap-1"
                          onClick={() => handleApply(opt.id)}
                          disabled={actionLoading === opt.id}
                        >
                          {actionLoading === opt.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <span>Apply</span>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </div>
    </>
  );
}
