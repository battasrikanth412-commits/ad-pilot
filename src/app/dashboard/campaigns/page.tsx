"use client";

import Header from "@/components/dashboard/header";
import { useCampaigns } from "@/lib/hooks";
import { formatCurrency, getHealthColor, getHealthBg } from "@/lib/utils";
import {
  Search,
  Filter,
  ChevronDown,
  ExternalLink,
  TrendingUp,
  Eye,
  MousePointerClick,
  DollarSign,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { SkeletonCard } from "@/components/dashboard/skeletons";

// ─── Campaign Card ───────────────────────────────────────────────
function CampaignCard({
  campaign,
  index,
}: {
  campaign: {
    id: string;
    name: string;
    status: string;
    healthScore: number;
    spend30d: number;
    roas: number;
    ctr: number;
    impressions: number;
  };
  index: number;
}) {
  return (
    <Link
      href={`/dashboard/campaigns/${campaign.id}`}
      className="card card-glow p-6 block group animate-fade-in-up cursor-pointer"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold group-hover:text-indigo-400 transition-colors flex items-center gap-2">
            {campaign.name}
            <ExternalLink className="w-3.5 h-3.5 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <span className={`badge badge-${campaign.status} mt-2`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {campaign.status}
          </span>
        </div>
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg border ${getHealthBg(
            campaign.healthScore
          )} ${getHealthColor(campaign.healthScore)}`}
        >
          {campaign.healthScore}
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-4 mt-5">
        {[
          { label: "Spend", value: formatCurrency(campaign.spend30d), icon: DollarSign },
          { label: "ROAS", value: `${campaign.roas}x`, icon: TrendingUp },
          { label: "CTR", value: `${campaign.ctr}%`, icon: MousePointerClick },
          { label: "Impressions", value: `${(campaign.impressions / 1000).toFixed(1)}K`, icon: Eye },
        ].map((m) => (
          <div key={m.label} className="text-center">
            <m.icon className="w-3.5 h-3.5 text-zinc-600 mx-auto mb-1" />
            <div className="text-sm font-semibold">{m.value}</div>
            <div className="text-[11px] text-zinc-600">{m.label}</div>
          </div>
        ))}
      </div>
    </Link>
  );
}

// ─── Campaigns Page ──────────────────────────────────────────────
export default function CampaignsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { campaigns, isLoading } = useCampaigns();

  const filtered = campaigns.filter((c: { name: string; status: string }) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <Header title="Campaigns" subtitle="Manage and analyze your Google Ads campaigns" />
      <div className="p-8 space-y-6 bg-gradient-radial">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm w-72">
              <Search className="w-4 h-4 text-zinc-500 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search campaigns..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent w-full outline-none text-sm placeholder:text-zinc-600"
              />
            </div>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none px-4 py-2.5 pr-9 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 outline-none cursor-pointer hover:border-zinc-700 transition-colors"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="ended">Ended</option>
              </select>
              <ChevronDown className="w-4 h-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
          <div className="text-sm text-zinc-500">
            {filtered.length} campaign{filtered.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Campaign grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} className="!h-56" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((campaign: { id: string; name: string; status: string; healthScore: number; spend30d: number; roas: number; ctr: number; impressions: number }, i: number) => (
              <CampaignCard key={campaign.id} campaign={campaign} index={i} />
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="card p-16 text-center">
            <Filter className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500">No campaigns match your filters</p>
          </div>
        )}
      </div>
    </>
  );
}
