"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { workspacesApi } from "../api/workspaces.api";
import type {
  CreateWorkspacePayload,
  ListWorkspacesFilters,
  UpdateWorkspacePayload,
} from "../types/workspaces.types";

export function useWorkspacesQuery(
  filters?: ListWorkspacesFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.workspaces.list(filters as Record<string, unknown>),
    queryFn: () => workspacesApi.listWorkspaces(filters),
    select: (res) => res?.data ?? [],
    enabled,
  });
}

export function useWorkspaceDetailQuery(workspaceId: string) {
  return useQuery({
    queryKey: queryKeys.workspaces.detail(workspaceId),
    queryFn: () => workspacesApi.getWorkspaceById(workspaceId),
    select: (res) => res?.data ?? null,
    enabled: Boolean(workspaceId),
  });
}

export function useCreateWorkspaceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateWorkspacePayload) =>
      workspacesApi.createWorkspace(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaces.all,
      });
    },
  });
}

export function useUpdateWorkspaceMutation(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateWorkspacePayload) =>
      workspacesApi.updateWorkspace(workspaceId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaces.all,
      });
    },
  });
}

export function useAssignWorkspaceMemberMutation(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      workspacesApi.assignWorkspaceMember(workspaceId, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaces.detail(workspaceId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaces.lists(),
      });
    },
  });
}

export function useRemoveWorkspaceMemberMutation(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      workspacesApi.removeWorkspaceMember(workspaceId, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaces.detail(workspaceId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaces.lists(),
      });
    },
  });
}
