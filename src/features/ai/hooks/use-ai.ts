"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { activityLogKeys } from "@/features/audit-logs/hooks/use-activity-logs";
import { queryKeys } from "@/lib/query/query-keys";
import { aiApi } from "../api/ai.api";
import type {
  CommitDraftTasksPayload,
  DecomposeBriefPayload,
} from "../types/ai.types";

export function useDecomposeBriefMutation() {
  return useMutation({
    mutationFn: (payload: DecomposeBriefPayload) =>
      aiApi.decomposeBrief(payload),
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
