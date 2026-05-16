"use client";

import Header from "@/components/dashboard/header";
import { useCampaignDetail } from "@/lib/hooks";
import { formatCurrency, getHealthColor, getHealthBg } from "@/lib/utils";
import { use, useState } from "react";
import {
  ArrowLeft,
  TrendingUp,
  Eye,
  MousePointerClick,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  PauseCircle,
  XCircle,
  Wand2,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { SkeletonPage } from "@/components/dashboard/skeletons";

const recommendationConfig: Record<
  string,
  { icon: React.ElementType; label: string; className: string; desc: string }
> = {
  keep: {
    icon: CheckCircle,
    label: "Keep",
    className: "badge-keep",
    desc: "Performing well",
  },
  pause: {
    icon: PauseCircle,
    label: "Pause",
    className: "badge-pause",
    desc: "Consider pausing",
  },
  optimize: {
    icon: Wand2,
    label: "Optimize",
    className: "badge-optimize",
    desc: "Can be improved",
  },
  remove: {
    icon: XCircle,
    label: "Remove",
    className: "badge-remove",
    desc: "Wasting money",
  },
};

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { campaign, keywords, isLoading } = useCampaignDetail(id);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  if (isLoading) {
    return (
      <>
        <Header title="Loading..." />
        <SkeletonPage />
      </>
    );
  }

  if (!campaign) {
    return (
      <>
        <Header title="Campaign Not Found" />
        <div className="p-8">
          <div className="card p-16 text-center">
            <AlertTriangle className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500">Campaign not found</p>
            <Link href="/dashboard/campaigns" className="text-indigo-400 text-sm mt-2 inline-block hover:text-indigo-300">
              ← Back to campaigns
            </Link>
          </div>
        </div>
      </>
    );
  }

  const wastedSpend = keywords
    .filter((k: { aiRecommendation: string | null }) => k.aiRecommendation === "remove" || k.aiRecommendation === "pause")
    .reduce((sum: number, k: { spend30d: number }) => sum + k.spend30d, 0);

  const handleApplyFix = async (keywordId: string) => {
    setActionLoading(keywordId);
    // In production, this would call an API to pause/remove the keyword
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setActionLoading(null);
  };

  return (
    <>
      <Header title={campaign.name} subtitle={`Campaign ID: ${campaign.id}`} />
      <div className="p-8 space-y-6 bg-gradient-radial">
        {/* Back link */}
        <Link
          href="/dashboard/campaigns"
          className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Campaigns
        </Link>

        {/* Campaign overview */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Health score card */}
          <div className="card p-6 card-glow animate-fade-in-up flex flex-col items-center justify-center text-center">
            <div
              className={`w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-2xl border ${getHealthBg(
                campaign.healthScore
              )} ${getHealthColor(campaign.healthScore)}`}
            >
              {campaign.healthScore}
            </div>
            <p className="text-sm text-zinc-400 mt-3">Health Score</p>
            <span className={`badge badge-${campaign.status} mt-2`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {campaign.status}
            </span>
          </div>

          {/* Metric cards */}
          {[
            {
              label: "Total Spend (30d)",
              value: formatCurrency(campaign.spend30d),
              icon: DollarSign,
              sub: `CPC: $${campaign.cpc}`,
            },
            {
              label: "ROAS",
              value: `${campaign.roas}x`,
              icon: TrendingUp,
              sub: `${campaign.conversions30d} conversions`,
            },
            {
              label: "Wasted Spend",
              value: formatCurrency(wastedSpend),
              icon: AlertTriangle,
              sub: `${((wastedSpend / campaign.spend30d) * 100).toFixed(0)}% of budget`,
              danger: true,
            },
          ].map((m, i) => (
            <div
              key={m.label}
              className="card p-6 card-glow animate-fade-in-up"
              style={{ animationDelay: `${(i + 1) * 100}ms` }}
            >
              <div className="w-10 h-10 rounded-xl bg-zinc-800/80 flex items-center justify-center mb-3">
                <m.icon className={`w-5 h-5 ${m.danger ? "text-red-400" : "text-zinc-400"}`} />
              </div>
              <div className={`text-2xl font-bold ${m.danger ? "text-red-400" : ""}`}>{m.value}</div>
              <p className="text-sm text-zinc-500 mt-0.5">{m.label}</p>
              <p className="text-xs text-zinc-600 mt-1">{m.sub}</p>
            </div>
          ))}
        </div>

        {/* Extra stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Impressions", value: `${(campaign.impressions / 1000).toFixed(1)}K`, icon: Eye },
            { label: "Clicks", value: campaign.clicks.toLocaleString(), icon: MousePointerClick },
            { label: "CTR", value: `${campaign.ctr}%`, icon: TrendingUp },
            { label: "CPC", value: `$${campaign.cpc}`, icon: DollarSign },
          ].map((s) => (
            <div key={s.label} className="card p-4 text-center">
              <s.icon className="w-4 h-4 text-zinc-600 mx-auto mb-1" />
              <div className="text-lg font-bold">{s.value}</div>
              <div className="text-xs text-zinc-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Keywords table */}
        <div className="card card-glow overflow-hidden animate-fade-in-up delay-300">
          <div className="p-6 pb-0">
            <h3 className="font-semibold">Keywords ({keywords.length})</h3>
            <p className="text-xs text-zinc-500 mt-0.5">AI analysis of each keyword&apos;s performance</p>
          </div>
          <div className="overflow-x-auto mt-4">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Keyword</th>
                  <th>Match Type</th>
                  <th>Spend (30d)</th>
                  <th>Conv.</th>
                  <th>CTR</th>
                  <th>AI Recommendation</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {keywords.map((kw: {
                  id: string;
                  text: string;
                  matchType: string;
                  spend30d: number;
                  conversions30d: number;
                  ctr: number;
                  aiRecommendation: string | null;
                  recommendationReason: string | null;
                }) => {
                  const rec = recommendationConfig[kw.aiRecommendation || "keep"];
                  const RecIcon = rec.icon;
                  return (
                    <tr key={kw.id}>
                      <td>
                        <div className="font-medium">{kw.text}</div>
                        <div className="text-xs text-zinc-600 mt-0.5 max-w-xs truncate">
                          {kw.recommendationReason}
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-zinc-800 text-zinc-400 border border-zinc-700 text-[11px]">
                          {kw.matchType}
                        </span>
                      </td>
                      <td className="text-zinc-300">{formatCurrency(kw.spend30d)}</td>
                      <td className={kw.conversions30d === 0 ? "text-red-400" : "text-zinc-300"}>
                        {kw.conversions30d}
                      </td>
                      <td className="text-zinc-300">{kw.ctr}%</td>
                      <td>
                        <span className={`badge ${rec.className}`}>
                          <RecIcon className="w-3 h-3" />
                          {rec.label}
                        </span>
                      </td>
                      <td>
                        {(kw.aiRecommendation === "remove" ||
                          kw.aiRecommendation === "pause") && (
                          <button
                            className="btn-primary !py-1.5 !px-3 !text-xs !rounded-lg flex items-center gap-1"
                            onClick={() => handleApplyFix(kw.id)}
                            disabled={actionLoading === kw.id}
                          >
                            {actionLoading === kw.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <span>Apply Fix</span>
                            )}
                          </button>
                        )}
                        {kw.aiRecommendation === "optimize" && (
                          <button className="btn-secondary !py-1.5 !px-3 !text-xs !rounded-lg">
                            Optimize
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
