import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type {
  AnalyticsApprovalTimeData,
  AnalyticsFilterParams,
  AnalyticsOverviewData,
  AnalyticsWorkloadItem,
} from "../types/analytics.types";

function cleanQuery(
  params?: AnalyticsFilterParams,
): Record<string, string> | undefined {
  if (!params) return undefined;
  const query: Record<string, string> = {};
  if (params.workspaceId) query.workspaceId = params.workspaceId;
  if (params.projectId) query.projectId = params.projectId;
  if (params.range) query.range = params.range;
  return Object.keys(query).length > 0 ? query : undefined;
}

export const analyticsApi = {
  getOverview(
    params?: AnalyticsFilterParams,
  ): Promise<ApiResponse<AnalyticsOverviewData>> {
    return apiClient<ApiResponse<AnalyticsOverviewData>>(
      "/analytics/overview",
      {
        method: "GET",
        query: cleanQuery(params),
      },
    );
  },

  getWorkload(
    params?: AnalyticsFilterParams,
  ): Promise<ApiResponse<AnalyticsWorkloadItem[]>> {
    return apiClient<ApiResponse<AnalyticsWorkloadItem[]>>(
      "/analytics/workload",
      {
        method: "GET",
        query: cleanQuery(params),
      },
    );
  },

  getApprovalTime(
    params?: AnalyticsFilterParams,
  ): Promise<ApiResponse<AnalyticsApprovalTimeData>> {
    return apiClient<ApiResponse<AnalyticsApprovalTimeData>>(
      "/analytics/approval-time",
      {
        method: "GET",
        query: cleanQuery(params),
      },
    );
  },
};
