import { useCallback, useEffect, useState } from 'react';
import {
  fetchDashboardMetrics,
  fetchMonthlyGrowth,
  fetchAiSuccessTrend,
  fetchUserDistribution,
  fetchApplicationFunnel,
  fetchTopIndustries,
  fetchRecentActivity,
  fetchVerificationRequests,
  fetchPlatformInsights,
  approveVerificationRequest,
  rejectVerificationRequest,
} from '@/jobmarket/services/dashboardService';
import type {
  DashboardMetrics,
  GrowthPoint,
  AiTrendPoint,
  DistributionPoint,
  FunnelStage,
  IndustryMetric,
  ActivityItem,
  VerificationRow,
  PlatformInsight,
} from '@/jobmarket/types/dashboard';


interface UseDashboardDataResult {
  metrics: DashboardMetrics | null;
  growthSeries: GrowthPoint[];
  aiTrend: AiTrendPoint[];
  distribution: DistributionPoint[];
  funnel: FunnelStage[];
  industries: IndustryMetric[];
  activities: ActivityItem[];
  verificationRequests: VerificationRow[];
  insights: PlatformInsight[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  approveVerification: (requestId: string, userId: string) => Promise<boolean>;
  rejectVerification: (requestId: string) => Promise<boolean>;
}

export function useDashboardData(): UseDashboardDataResult {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [growthSeries, setGrowthSeries] = useState<GrowthPoint[]>([]);
  const [aiTrend, setAiTrend] = useState<AiTrendPoint[]>([]);
  const [distribution, setDistribution] = useState<DistributionPoint[]>([]);
  const [funnel, setFunnel] = useState<FunnelStage[]>([]);
  const [industries, setIndustries] = useState<IndustryMetric[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [verificationRequests, setVerificationRequests] = useState<VerificationRow[]>([]);
  const [insights, setInsights] = useState<PlatformInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [metricsResponse, growthResponse, aiResponse, distributionResponse, funnelResponse, industryResponse, activityResponse, verificationResponse, insightResponse] = await Promise.all([
        fetchDashboardMetrics(),
        fetchMonthlyGrowth(),
        fetchAiSuccessTrend(),
        fetchUserDistribution(),
        fetchApplicationFunnel(),
        fetchTopIndustries(),
        fetchRecentActivity(),
        fetchVerificationRequests(),
        fetchPlatformInsights(),
      ]);

      setMetrics(metricsResponse);
      setGrowthSeries(growthResponse);
      setAiTrend(aiResponse);
      setDistribution(distributionResponse);
      setFunnel(funnelResponse);
      setIndustries(industryResponse);
      setActivities(activityResponse);
      setVerificationRequests(verificationResponse);
      setInsights(insightResponse);
    } catch (caught) {
      setError((caught as Error)?.message ?? 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const approveVerification = async (requestId: string, userId: string) => {
    const success = await approveVerificationRequest(requestId, userId);
    if (success) {
      await refresh();
    }
    return success;
  };

  const rejectVerification = async (requestId: string) => {
    const success = await rejectVerificationRequest(requestId);
    if (success) {
      await refresh();
    }
    return success;
  };

  return {
    metrics,
    growthSeries,
    aiTrend,
    distribution,
    funnel,
    industries,
    activities,
    verificationRequests,
    insights,
    loading,
    error,
    refresh,
    approveVerification,
    rejectVerification,
  };
}
