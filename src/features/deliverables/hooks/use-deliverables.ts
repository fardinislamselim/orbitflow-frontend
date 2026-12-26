"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { deliverablesApi } from "../api/deliverables.api";
import type {
  DeliverableListFilters,
  ReviewDeliverablePayload,
} from "../types/deliverables.types";

export function useDeliverablesQuery(
  filters?: DeliverableListFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.deliverables.list(filters as Record<string, unknown>),
    queryFn: () => deliverablesApi.listDeliverables(filters),
    enabled,
  });
}

export function useDeliverableDetailQuery(deliverableId: string | null) {
  return useQuery({
    queryKey: queryKeys.deliverables.detail(deliverableId ?? ""),
    queryFn: () => deliverablesApi.getDeliverableById(deliverableId ?? ""),
    select: (res) => res?.data ?? null,
    enabled: Boolean(deliverableId),
  });
}

export function useDeliverableProjectsQuery(
  params?: { searchTerm?: string; page?: number; limit?: number },
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.projects.list({
      scope: "deliverable-picker",
      ...(params ?? {}),
    }),
    queryFn: () => deliverablesApi.listProjects(params),
    enabled,
  });
}

export function useSubmitDeliverableMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: FormData | Record<string, unknown>) =>
      deliverablesApi.submitDeliverable(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.deliverables.all,
      });
    },
  });
}

export function useUploadVersionMutation(deliverableId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: FormData | Record<string, unknown>) =>
      deliverablesApi.uploadDeliverableVersion(deliverableId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.deliverables.all,
      });
    },
  });
}

export function useReviewDeliverableMutation(deliverableId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ReviewDeliverablePayload) =>
      deliverablesApi.reviewDeliverable(deliverableId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.deliverables.all,
      });
    },
  });
}
