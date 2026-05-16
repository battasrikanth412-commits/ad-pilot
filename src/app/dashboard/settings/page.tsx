"use client";

import Header from "@/components/dashboard/header";
import {
  User,
  CreditCard,
  Link2,
  Bell,
  Shield,
  Mail,
  Globe,
  Key,
  ExternalLink,
  Check,
  ChevronRight,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function SettingsPage() {
  const { data: profile, mutate } = useSWR("/api/user", fetcher);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setCompany(profile.company || "");
    }
  }, [profile]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, company }),
      });
      if (res.ok) {
        mutate();
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch {
      // Error handled silently — user sees the form didn't update
    }
    setSaving(false);
  };

  const integrations = [
    {
      name: "Google Ads",
      status: "connected",
      account: "Mitchell Dental (xxx-xxx-1234)",
      icon: Globe,
    },
    {
      name: "Slack",
      status: "disconnected",
      account: null,
      icon: Bell,
    },
    {
      name: "Email Reports",
      status: "connected",
      account: "Weekly on Mondays",
      icon: Mail,
    },
  ];

  return (
    <>
      <Header title="Settings" subtitle="Manage your account, billing, and integrations" />
      <div className="p-8 space-y-6 bg-gradient-radial max-w-4xl">
        {/* Account section */}
        <div className="card p-6 card-glow animate-fade-in-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <User className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-semibold">Account</h3>
              <p className="text-xs text-zinc-500">Your personal information</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <label className="text-sm text-zinc-400 w-32 flex-shrink-0">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm outline-none focus:border-indigo-500/50 transition-colors"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <label className="text-sm text-zinc-400 w-32 flex-shrink-0">Email</label>
              <input
                type="email"
                value={profile?.email || ""}
                disabled
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-900/50 border border-zinc-800/50 text-sm text-zinc-500 cursor-not-allowed"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <label className="text-sm text-zinc-400 w-32 flex-shrink-0">Company</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm outline-none focus:border-indigo-500/50 transition-colors"
              />
            </div>
            <div className="pt-4 border-t border-zinc-800/50 flex items-center justify-end gap-3">
              {saved && (
                <span className="text-xs text-emerald-400 flex items-center gap-1 animate-fade-in">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Saved successfully
                </span>
              )}
              <button
                className="btn-primary !py-2.5 !px-6 !text-sm flex items-center gap-2"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Billing section */}
        <div className="card p-6 card-glow animate-fade-in-up delay-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold">Billing & Plan</h3>
              <p className="text-xs text-zinc-500">Your current subscription</p>
            </div>
          </div>
          <div className="p-5 rounded-xl bg-zinc-900/50 border border-indigo-500/20">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold capitalize">
                    {profile?.plan || "Free"} Plan
                  </span>
                  <span className="badge badge-active text-[11px]">Active</span>
                </div>
                <p className="text-sm text-zinc-500 mt-0.5">
                  {profile?.plan === "growth" ? "$99/month" : profile?.plan === "starter" ? "$29/month" : "Free forever"}
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-extrabold">
                  {profile?.plan === "growth" ? "$99" : profile?.plan === "starter" ? "$29" : "$0"}
                </span>
                <span className="text-zinc-500 text-sm">/mo</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {[
                "2 Google Ads accounts",
                "Unlimited campaigns",
                "Daily AI reports",
                "Priority support",
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm text-zinc-400">
                  <Check className="w-3.5 h-3.5 text-indigo-400" />
                  {feature}
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button className="btn-secondary !py-2 !px-5 !text-sm">
                Change Plan
              </button>
              <button className="btn-ghost !text-sm text-zinc-600 hover:!text-red-400">
                Cancel Subscription
              </button>
            </div>
          </div>
        </div>

        {/* Integrations section */}
        <div className="card p-6 card-glow animate-fade-in-up delay-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Link2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-semibold">Integrations</h3>
              <p className="text-xs text-zinc-500">Connected services and accounts</p>
            </div>
          </div>
          <div className="space-y-3">
            {integrations.map((integration) => {
              const IntegrationIcon = integration.icon;
              return (
                <div
                  key={integration.name}
                  className="flex items-center gap-4 p-4 rounded-xl hover:bg-zinc-800/30 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center flex-shrink-0">
                    <IntegrationIcon className="w-5 h-5 text-zinc-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{integration.name}</div>
                    {integration.account ? (
                      <p className="text-xs text-zinc-500">{integration.account}</p>
                    ) : (
                      <p className="text-xs text-zinc-600">Not connected</p>
                    )}
                  </div>
                  {integration.status === "connected" ? (
                    <span className="badge badge-active text-[11px]">
                      <Check className="w-3 h-3" />
                      Connected
                    </span>
                  ) : (
                    <button className="btn-secondary !py-1.5 !px-4 !text-xs flex items-center gap-1">
                      Connect <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Security section */}
        <div className="card p-6 card-glow animate-fade-in-up delay-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h3 className="font-semibold">Security</h3>
              <p className="text-xs text-zinc-500">Password and authentication settings</p>
            </div>
          </div>
          <div className="space-y-3">
            <button className="flex items-center justify-between w-full p-4 rounded-xl hover:bg-zinc-800/30 transition-colors text-left">
              <div className="flex items-center gap-3">
                <Key className="w-4 h-4 text-zinc-500" />
                <div>
                  <p className="text-sm font-medium">Change Password</p>
                  <p className="text-xs text-zinc-600">Managed by authentication provider</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </button>
            <button className="flex items-center justify-between w-full p-4 rounded-xl hover:bg-zinc-800/30 transition-colors text-left">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-zinc-500" />
                <div>
                  <p className="text-sm font-medium">Two-Factor Authentication</p>
                  <p className="text-xs text-zinc-600">Not enabled</p>
                </div>
              </div>
              <button className="btn-secondary !py-1.5 !px-3 !text-xs">
                Enable
              </button>
            </button>
          </div>
        </div>

        {/* Danger zone */}
        <div className="card p-6 border-red-500/20 animate-fade-in-up delay-400">
          <h3 className="font-semibold text-red-400 mb-2">Danger Zone</h3>
          <p className="text-sm text-zinc-500 mb-4">
            Permanently delete your account and all associated data. This cannot be undone.
          </p>
          <button className="px-4 py-2 rounded-xl border border-red-500/30 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
            Delete Account
          </button>
        </div>
      </div>
    </>
  );
}
