import { apiClient } from "@/lib/api/client";
import type {
  ActivityLogFilters,
  ActivityLogListResponse,
} from "../types/activity-logs.types";

function cleanQueryParams(
  filters?: ActivityLogFilters,
): Record<string, string | number> | undefined {
  if (!filters) return undefined;

  const query: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== "") {
      query[key] = value as string | number;
    }
  }

  return Object.keys(query).length > 0 ? query : undefined;
}

export const activityLogsApi = {
  getActivityLogs(
    filters?: ActivityLogFilters,
  ): Promise<ActivityLogListResponse> {
    return apiClient<ActivityLogListResponse>("/activity-logs", {
      method: "GET",
      query: cleanQueryParams(filters),
    });
  },
};
