"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { activityLogsApi } from "../api/activity-logs.api";
import type { ActivityLogFilters } from "../types/activity-logs.types";

export const activityLogKeys = {
  all: ["activity-logs"] as const,
  list: (orgId: string | null, filters?: ActivityLogFilters) =>
    [...activityLogKeys.all, "list", orgId ?? "none", filters ?? {}] as const,
};

export function useActivityLogsQuery(
  orgId: string | null,
  filters?: ActivityLogFilters,
) {
  return useQuery({
    queryKey: activityLogKeys.list(orgId, filters),
    queryFn: () => activityLogsApi.getActivityLogs(filters),
    enabled: Boolean(orgId),
    placeholderData: keepPreviousData,
  });
}
