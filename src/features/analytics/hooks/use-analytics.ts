"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { analyticsApi } from "../api/analytics.api";
import type { AnalyticsFilterParams } from "../types/analytics.types";

export function useAnalyticsOverview(
  orgId: string | null,
  params?: AnalyticsFilterParams,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.analytics.overview(
      orgId,
      params as Record<string, unknown>,
    ),
    queryFn: () => analyticsApi.getOverview(params),
    select: (res) => res.data,
    enabled: Boolean(orgId) && enabled,
  });
}

export function useAnalyticsWorkload(
  orgId: string | null,
  params?: AnalyticsFilterParams,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.analytics.workload(
      orgId,
      params as Record<string, unknown>,
    ),
    queryFn: () => analyticsApi.getWorkload(params),
    select: (res) => res.data ?? [],
    enabled: Boolean(orgId) && enabled,
  });
}

export function useAnalyticsApprovalTime(
  orgId: string | null,
  params?: AnalyticsFilterParams,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.analytics.approvalTime(
      orgId,
      params as Record<string, unknown>,
    ),
    queryFn: () => analyticsApi.getApprovalTime(params),
    select: (res) => res.data,
    enabled: Boolean(orgId) && enabled,
  });
}
