import useSWR, { mutate as globalMutate } from "swr";

// ─── Fetcher ─────────────────────────────────────────────────────
const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const error = new Error("API request failed");
    throw error;
  }
  return res.json();
};

// ─── Dashboard Data ──────────────────────────────────────────────
export function useDashboard() {
  const { data, error, isLoading } = useSWR("/api/dashboard", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  });

  return {
    stats: data?.stats,
    spendChartData: data?.spendChartData,
    healthChartData: data?.healthChartData,
    campaigns: data?.campaigns,
    isLoading,
    error,
  };
}

// ─── Campaigns ───────────────────────────────────────────────────
export function useCampaigns() {
  const { data, error, isLoading } = useSWR("/api/campaigns", fetcher, {
    revalidateOnFocus: false,
  });

  return {
    campaigns: data || [],
    isLoading,
    error,
  };
}

// ─── Campaign Detail ─────────────────────────────────────────────
export function useCampaignDetail(id: string) {
  const { data, error, isLoading } = useSWR(
    id ? `/api/campaigns/${id}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    campaign: data,
    keywords: data?.keywords || [],
    isLoading,
    error,
  };
}

// ─── Optimizations ───────────────────────────────────────────────
export function useOptimizations() {
  const { data, error, isLoading, mutate } = useSWR(
    "/api/optimizations",
    fetcher,
    { revalidateOnFocus: false }
  );

  const applyOptimization = async (id: string) => {
    try {
      await fetch("/api/optimizations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "apply" }),
      });
      // Revalidate optimizations and dashboard
      mutate();
      globalMutate("/api/dashboard");
    } catch (err) {
      // Errors are handled by SWR's error state
    }
  };

  const revertOptimization = async (id: string) => {
    try {
      await fetch("/api/optimizations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "revert" }),
      });
      mutate();
      globalMutate("/api/dashboard");
    } catch (err) {
      // Errors are handled by SWR's error state
    }
  };

  return {
    optimizations: data || [],
    isLoading,
    error,
    applyOptimization,
    revertOptimization,
  };
}

// ─── Insights ────────────────────────────────────────────────────
export function useInsights() {
  const { data, error, isLoading } = useSWR("/api/insights", fetcher, {
    revalidateOnFocus: false,
  });

  return {
    insight: data,
    isLoading,
    error,
  };
}
