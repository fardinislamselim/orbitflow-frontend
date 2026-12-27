"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { activityLogKeys } from "@/features/audit-logs/hooks/use-activity-logs";
import { queryKeys } from "@/lib/query/query-keys";
import { aiApi } from "../api/ai.api";
import type {
  CommitDraftTasksPayload,
  DecomposeBriefPayload,
  GenerateWeeklyReportDraftPayload,
  UpdateWeeklyReportPayload,
} from "../types/ai.types";

export const aiKeys = {
  all: ["ai"] as const,
  usage: (orgId?: string | null) => ["ai", "usage", orgId] as const,
  weeklyReports: (projectId: string) =>
    ["ai", "weekly-reports", projectId] as const,
};

export function useDecomposeBriefMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DecomposeBriefPayload) =>
      aiApi.decomposeBrief(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: aiKeys.all });
    },
  });
}

export function useCommitDraftTasksMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CommitDraftTasksPayload) =>
      aiApi.commitDraftTasks(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      void queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}

export function useAiUsageQuery(orgId?: string | null, enabled = true) {
  return useQuery({
    queryKey: aiKeys.usage(orgId),
    queryFn: async () => {
      const res = await aiApi.getUsage();
      return res.data;
    },
    enabled: Boolean(orgId) && enabled,
    retry: false,
  });
}

export function useWeeklyReportsQuery(projectId: string, enabled = true) {
  return useQuery({
    queryKey: aiKeys.weeklyReports(projectId),
    queryFn: async () => {
      const res = await aiApi.listWeeklyReports(projectId);
      return res.data;
    },
    enabled: Boolean(projectId) && enabled,
  });
}

export function useGenerateWeeklyReportDraftMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GenerateWeeklyReportDraftPayload) =>
      aiApi.generateWeeklyReportDraft(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: aiKeys.weeklyReports(projectId),
      });
      void queryClient.invalidateQueries({ queryKey: aiKeys.all });
    },
  });
}

export function useUpdateWeeklyReportMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reportId,
      payload,
    }: {
      reportId: string;
      payload: UpdateWeeklyReportPayload;
    }) => aiApi.updateWeeklyReport(reportId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: aiKeys.weeklyReports(projectId),
      });
    },
  });
}

export function useApproveAndSendWeeklyReportMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reportId: string) =>
      aiApi.approveAndSendWeeklyReport(reportId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: aiKeys.weeklyReports(projectId),
      });
      void queryClient.invalidateQueries({ queryKey: activityLogKeys.all });
    },
  });
}
