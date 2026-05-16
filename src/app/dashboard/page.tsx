"use client";

import Header from "@/components/dashboard/header";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useDashboard } from "@/lib/hooks";
import { useOptimizations } from "@/lib/hooks";
import { formatCurrency, formatPercent, getHealthColor } from "@/lib/utils";
import { SkeletonPage } from "@/components/dashboard/skeletons";

// ─── Stat Card ───────────────────────────────────────────────────
function StatCard({
  label,
  value,
  change,
  icon: Icon,
  accent,
  index,
}: {
  label: string;
  value: string;
  change: number;
  icon: React.ElementType;
  accent: string;
  index: number;
}) {
  const isPositive = change >= 0;
  return (
    <div
      className={`card stat-card ${accent} p-6 animate-fade-in-up`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-zinc-800/80 flex items-center justify-center">
          <Icon className="w-5 h-5 text-zinc-400" />
        </div>
        <div
          className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
            isPositive
              ? "bg-emerald-400/10 text-emerald-400"
              : "bg-red-400/10 text-red-400"
          }`}
        >
          {isPositive ? (
            <ArrowUpRight className="w-3 h-3" />
          ) : (
            <ArrowDownRight className="w-3 h-3" />
          )}
          {formatPercent(change)}
        </div>
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="text-sm text-zinc-500 mt-1">{label}</div>
    </div>
  );
}

// ─── Spend Chart ─────────────────────────────────────────────────
function SpendChart({ data }: { data: { date: string; spend: number; conversions: number }[] }) {
  return (
    <div className="card p-6 card-glow animate-fade-in-up delay-400">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold">Spend & Conversions</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Last 30 days performance</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            <span className="text-zinc-500">Spend</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-zinc-500">Conversions</span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="convGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(39,39,42,0.5)" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="left" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: "#18181b",
              border: "1px solid #27272a",
              borderRadius: "12px",
              fontSize: 13,
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="spend"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#spendGrad)"
          />
          <Area
            yAxisId="right"
            type="monotone"
            dataKey="conversions"
            stroke="#34d399"
            strokeWidth={2}
            fill="url(#convGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Campaign Health Chart ───────────────────────────────────────
function HealthChart({ data }: { data: { name: string; score: number; fill: string }[] }) {
  return (
    <div className="card p-6 card-glow animate-fade-in-up delay-500">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold">Campaign Health</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Health scores by campaign</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" barSize={16}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(39,39,42,0.5)" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={130}
          />
          <Tooltip
            contentStyle={{
              background: "#18181b",
              border: "1px solid #27272a",
              borderRadius: "12px",
              fontSize: 13,
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}
            formatter={(value) => [`${value}/100`, "Health Score"]}
          />
          <Bar dataKey="score" radius={[0, 6, 6, 0]} fill="#6366f1">
            {data.map((entry, index) => (
              <rect key={index} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Top Campaigns Table ─────────────────────────────────────────
interface CampaignData {
  id: string;
  name: string;
  status: string;
  healthScore: number;
  spend30d: number;
  roas: number;
  conversions30d: number;
}

function TopCampaigns({ campaigns }: { campaigns: CampaignData[] }) {
  return (
    <div className="card card-glow animate-fade-in-up delay-500 overflow-hidden">
      <div className="flex items-center justify-between p-6 pb-0">
        <div>
          <h3 className="font-semibold">Top Campaigns</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Performance overview</p>
        </div>
        <Link
          href="/dashboard/campaigns"
          className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
        >
          View All <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table mt-4">
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Status</th>
              <th>Health</th>
              <th>Spend</th>
              <th>ROAS</th>
              <th>Conv.</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => (
              <tr key={c.id}>
                <td className="font-medium">{c.name}</td>
                <td>
                  <span className={`badge badge-${c.status}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {c.status}
                  </span>
                </td>
                <td>
                  <span className={`font-bold ${getHealthColor(c.healthScore)}`}>
                    {c.healthScore}
                  </span>
                </td>
                <td className="text-zinc-300">{formatCurrency(c.spend30d)}</td>
                <td className="text-zinc-300">{c.roas}x</td>
                <td className="text-zinc-300">{c.conversions30d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Recent Optimizations ────────────────────────────────────────
function RecentOptimizations() {
  const { optimizations, isLoading } = useOptimizations();

  const typeIcons: Record<string, React.ElementType> = {
    keyword_pause: AlertTriangle,
    negative_keyword: Target,
    bid_adjust: TrendingDown,
    budget_realloc: DollarSign,
  };

  if (isLoading) {
    return (
      <div className="card p-6 animate-pulse">
        <div className="skeleton h-5 w-40 rounded-lg mb-5" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6 card-glow animate-fade-in-up delay-600">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-semibold">Recent Optimizations</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Last applied changes</p>
        </div>
        <Link
          href="/dashboard/optimizations"
          className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
        >
          View All <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="space-y-3">
        {optimizations.slice(0, 4).map((opt: { id: string; type: string; action: string; target: string; savings: number }) => {
          const Icon = typeIcons[opt.type] || Zap;
          return (
            <div
              key={opt.id}
              className="flex items-start gap-3 p-3 rounded-xl hover:bg-zinc-800/40 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{opt.action}</p>
                <p className="text-xs text-zinc-500">{opt.target}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-semibold text-emerald-400">
                  +{formatCurrency(opt.savings)}
                </p>
                <p className="text-xs text-zinc-600">saved/mo</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Dashboard Page ──────────────────────────────────────────────
export default function DashboardPage() {
  const { stats, spendChartData, healthChartData, campaigns, isLoading } = useDashboard();

  if (isLoading || !stats) {
    return (
      <>
        <Header title="Dashboard" subtitle="Your Google Ads performance at a glance" />
        <SkeletonPage />
      </>
    );
  }

  const statCards = [
    {
      label: "Total Spend (30d)",
      value: formatCurrency(stats.totalSpend),
      change: stats.spendChange,
      icon: DollarSign,
      accent: "accent-indigo",
    },
    {
      label: "Conversions (30d)",
      value: stats.totalConversions.toString(),
      change: stats.conversionsChange,
      icon: TrendingUp,
      accent: "accent-emerald",
    },
    {
      label: "Avg. ROAS",
      value: `${stats.avgRoas}x`,
      change: stats.roasChange,
      icon: Target,
      accent: "accent-amber",
    },
    {
      label: "Wasted Spend",
      value: formatCurrency(stats.wastedSpend),
      change: stats.wastedChange,
      icon: AlertTriangle,
      accent: "accent-red",
    },
  ];

  return (
    <>
      <Header title="Dashboard" subtitle="Your Google Ads performance at a glance" />
      <div className="p-8 space-y-8 bg-gradient-radial">
        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {statCards.map((stat, i) => (
            <StatCard key={stat.label} {...stat} index={i} />
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpendChart data={spendChartData || []} />
          <HealthChart data={healthChartData || []} />
        </div>

        {/* Bottom section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TopCampaigns campaigns={campaigns || []} />
          </div>
          <RecentOptimizations />
        </div>
      </div>
    </>
  );
}
