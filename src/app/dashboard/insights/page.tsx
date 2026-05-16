"use client";

import Header from "@/components/dashboard/header";
import { useInsights } from "@/lib/hooks";
import { formatCurrency } from "@/lib/utils";
import {
  BrainCircuit,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Lightbulb,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { SkeletonPage } from "@/components/dashboard/skeletons";

const impactColors: Record<string, { bg: string; text: string; border: string }> = {
  high: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20" },
  medium: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20" },
  low: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
};

const categoryIcons: Record<string, React.ElementType> = {
  "Wasted Keywords": AlertTriangle,
  "Budget Mismatch": DollarSign,
  "Bid Optimization": TrendingUp,
  "Match Type Issue": Lightbulb,
  "Quick Win": Sparkles,
};

export default function InsightsPage() {
  const { insight, isLoading } = useInsights();

  if (isLoading || !insight) {
    return (
      <>
        <Header title="AI Insights" subtitle="Powered by advanced campaign analysis" />
        <SkeletonPage />
      </>
    );
  }

  const generated = new Date(insight.generatedAt).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <Header title="AI Insights" subtitle="Powered by advanced campaign analysis" />
      <div className="p-8 space-y-6 bg-gradient-radial">
        {/* Summary card */}
        <div className="card card-glow p-8 animate-fade-in-up relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                <BrainCircuit className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h2 className="font-semibold">Weekly AI Report</h2>
                <p className="text-xs text-zinc-500">{generated}</p>
              </div>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed max-w-3xl">
              {insight.summary}
            </p>
          </div>
        </div>

        {/* Key metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="card p-6 card-glow stat-card accent-red animate-fade-in-up delay-100">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <span className="text-xs text-red-400/80 font-medium bg-red-500/10 px-2.5 py-1 rounded-full">
                Needs attention
              </span>
            </div>
            <div className="text-3xl font-bold text-red-400">
              {formatCurrency(insight.wastedEstimate)}
            </div>
            <p className="text-sm text-zinc-500 mt-1">Wasted spend this month</p>
            <p className="text-xs text-zinc-600 mt-2">
              Across keywords with zero or near-zero conversions
            </p>
          </div>

          <div className="card p-6 card-glow stat-card accent-emerald animate-fade-in-up delay-200">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="text-xs text-emerald-400/80 font-medium bg-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" />
                Opportunity
              </span>
            </div>
            <div className="text-3xl font-bold text-emerald-400">
              {formatCurrency(insight.savingsOpportunity)}
            </div>
            <p className="text-sm text-zinc-500 mt-1">Potential monthly savings</p>
            <p className="text-xs text-zinc-600 mt-2">
              {insight.insights.length} optimization opportunities identified
            </p>
          </div>
        </div>

        {/* Insights list */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Detailed Insights
          </h3>
          {insight.insights.map(
            (
              item: {
                category: string;
                title: string;
                description: string;
                impact: string;
                savingsEstimate: number;
              },
              i: number
            ) => {
              const colors = impactColors[item.impact] || impactColors.medium;
              const Icon = categoryIcons[item.category] || Lightbulb;

              return (
                <div
                  key={i}
                  className="card p-6 card-glow group animate-fade-in-up"
                  style={{ animationDelay: `${(i + 3) * 100}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className={`w-5 h-5 ${colors.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span
                          className={`badge ${colors.bg} ${colors.text} border ${colors.border} text-[11px]`}
                        >
                          {item.impact.toUpperCase()} IMPACT
                        </span>
                        <span className="text-xs text-zinc-600">{item.category}</span>
                      </div>
                      <h4 className="font-semibold mb-2 group-hover:text-indigo-400 transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-sm text-zinc-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-lg font-bold text-emerald-400">
                        {formatCurrency(item.savingsEstimate)}
                      </div>
                      <p className="text-xs text-zinc-600">potential savings</p>
                      <button className="btn-primary !py-1.5 !px-3 !text-xs !rounded-lg mt-3 flex items-center gap-1 ml-auto">
                        <span>Fix Now</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }
          )}
        </div>
      </div>
    </>
  );
}
