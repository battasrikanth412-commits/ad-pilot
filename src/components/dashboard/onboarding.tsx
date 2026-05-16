"use client";

import { useState, useEffect } from "react";
import React from "react";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Zap,
  Link2,
  BarChart3,
  Sparkles,
} from "lucide-react";

interface OnboardingStep {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  completed: boolean;
  action?: () => void;
  href?: string;
}

export default function OnboardingChecklist() {
  const [dismissed, setDismissed] = useState(false);
  const [steps, setSteps] = useState<OnboardingStep[]>([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    // Check if already dismissed
    if (localStorage.getItem("adpilot_onboarding_dismissed")) {
      setDismissed(true);
      return;
    }

    // Check completion status
    async function checkSteps() {
      try {
        const [userRes, campaignsRes, insightsRes, optimizationsRes] = await Promise.all([
          fetch("/api/user"),
          fetch("/api/campaigns"),
          fetch("/api/insights"),
          fetch("/api/optimizations"),
        ]);

        const user = userRes.ok ? await userRes.json() : null;
        const campaigns = campaignsRes.ok ? await campaignsRes.json() : [];
        const insights = insightsRes.ok ? await insightsRes.json() : null;
        const optimizations = optimizationsRes.ok ? await optimizationsRes.json() : [];

        setSteps([
          {
            id: "account",
            label: "Create your account",
            description: "Sign up and set up your profile",
            icon: CheckCircle2,
            completed: !!user,
            href: "/dashboard/settings",
          },
          {
            id: "connect",
            label: "Connect Google Ads",
            description: "Link your Google Ads account via OAuth",
            icon: Link2,
            completed: campaigns.length > 0,
            href: "/dashboard/settings",
          },
          {
            id: "review",
            label: "Review your campaigns",
            description: "Check your campaign health scores",
            icon: BarChart3,
            completed: campaigns.length > 0,
            href: "/dashboard/campaigns",
          },
          {
            id: "insights",
            label: "Get AI insights",
            description: "Run your first AI analysis",
            icon: Sparkles,
            completed: !!insights && !("error" in insights),
            href: "/dashboard/insights",
          },
          {
            id: "optimize",
            label: "Apply your first fix",
            description: "Use one-click optimizations to save money",
            icon: Zap,
            completed: Array.isArray(optimizations) && optimizations.length > 0,
            href: "/dashboard/optimizations",
          },
        ]);
      } catch {
        // Silently fail — onboarding is non-critical
      }
    }

    checkSteps();
  }, []);


  if (dismissed || steps.length === 0) return null;

  const completed = steps.filter((s) => s.completed).length;
  const progress = Math.round((completed / steps.length) * 100);

  if (progress === 100 && !showTutorial) return null; // All done!

  return (
    <>
      {/* Step-by-step tutorial modal */}
      {showTutorial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-zinc-900 rounded-2xl p-8 w-full max-w-md shadow-xl border border-zinc-800">
            <h3 className="text-lg font-bold text-zinc-100 mb-2">Welcome to AdPilot!</h3>
            <p className="text-sm text-zinc-400 mb-4">{steps[tutorialStep]?.description}</p>
            <div className="flex items-center gap-2 mb-6">
              {steps.map((step, idx) => (
                <span
                  key={step.id}
                  className={`w-2 h-2 rounded-full ${
                    idx === tutorialStep ? "bg-indigo-500" : "bg-zinc-700"
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2 justify-end">
              <button
                className="px-3 py-1.5 rounded text-xs bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                onClick={() => setShowTutorial(false)}
              >
                Skip
              </button>
              {tutorialStep > 0 && (
                <button
                  className="px-3 py-1.5 rounded text-xs bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  onClick={() => setTutorialStep((s) => s - 1)}
                >
                  Back
                </button>
              )}
              {tutorialStep < steps.length - 1 ? (
                <button
                  className="px-3 py-1.5 rounded text-xs bg-indigo-600 text-white hover:bg-indigo-500"
                  onClick={() => setTutorialStep((s) => s + 1)}
                >
                  Next
                </button>
              ) : (
                <button
                  className="px-3 py-1.5 rounded text-xs bg-emerald-600 text-white hover:bg-emerald-500"
                  onClick={() => setShowTutorial(false)}
                >
                  Finish
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mx-8 mt-6 p-5 rounded-2xl border border-zinc-800/50 bg-zinc-900/50 backdrop-blur-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              Getting Started
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              {completed}/{steps.length} steps completed
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Progress ring */}
            <div className="relative w-10 h-10">
              <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-zinc-800"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray={`${progress} 100`}
                  strokeLinecap="round"
                  className="text-indigo-500 transition-all duration-500"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-zinc-300">
                {progress}%
              </span>
            </div>
            <button
              onClick={() => {
                setDismissed(true);
                localStorage.setItem("adpilot_onboarding_dismissed", "true");
              }}
              className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
            >
              Dismiss
            </button>
            <button
              onClick={() => {
                setShowTutorial(true);
                setTutorialStep(0);
              }}
              className="text-xs text-indigo-500 hover:text-indigo-400 underline ml-2"
            >
              Help
            </button>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-1">
          {steps.map((step, idx) => {
            const Icon = step.completed ? CheckCircle2 : Circle;
            return (
              <a
                key={step.id}
                href={step.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${
                  step.completed
                    ? "text-zinc-600"
                    : "text-zinc-300 hover:bg-zinc-800/50"
                }`}
                tabIndex={0}
                aria-label={step.label}
                title={step.description}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    step.completed ? "text-emerald-500" : "text-zinc-600"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-xs font-medium ${
                      step.completed
                        ? "line-through text-zinc-600"
                        : "text-zinc-200"
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="text-[10px] text-zinc-600 truncate">
                    {step.description}
                  </p>
                </div>
                {!step.completed && (
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-700 group-hover:text-indigo-400 transition-colors" />
                )}
              </a>
            );
          })}
        </div>
      </div>
    </>
  );
}
