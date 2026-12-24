"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { activityLogKeys } from "@/features/audit-logs/hooks/use-activity-logs";
import { queryKeys } from "@/lib/query/query-keys";
import { projectsApi } from "../api/projects.api";
import type {
  AddProjectMemberPayload,
  CreateProjectPayload,
  ProjectListFilters,
  UpdateProjectMemberPayload,
  UpdateProjectPayload,
} from "../types/projects.types";

export function useProjectsQuery(
  orgId: string | null,
  filters?: ProjectListFilters,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.projects.list(filters as Record<string, unknown>),
      orgId ?? "none",
    ] as const,
    queryFn: () => projectsApi.getProjects(filters),
    enabled: Boolean(orgId),
    // Keep the old page while the next one loads, but never across organizations.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey.at(-1) === orgId ? previous : undefined,
  });
}

export function useProjectDetailQuery(orgId: string | null, projectId: string) {
  return useQuery({
    queryKey: [
      ...queryKeys.projects.detail(projectId),
      orgId ?? "none",
    ] as const,
    queryFn: () => projectsApi.getProjectById(projectId),
    select: (res) => res?.data ?? null,
    enabled: Boolean(orgId && projectId),
  });
}

export function useProjectWorkspacesQuery(orgId: string | null) {
  return useQuery({
    queryKey: [...queryKeys.workspaces.lists(), orgId ?? "none"] as const,
    queryFn: () => projectsApi.getWorkspaces(),
    select: (res) => res?.data ?? [],
    enabled: Boolean(orgId),
  });
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProjectPayload) =>
      projectsApi.createProject(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaces.all,
      });
      void queryClient.invalidateQueries({
        queryKey: activityLogKeys.all,
      });
    },
  });
}

export function useUpdateProjectMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProjectPayload) =>
      projectsApi.updateProject(projectId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all,
      });
      void queryClient.invalidateQueries({
        queryKey: activityLogKeys.all,
      });
    },
  });
}

export function useArchiveProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => projectsApi.archiveProject(projectId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all,
      });
      void queryClient.invalidateQueries({
        queryKey: activityLogKeys.all,
      });
    },
  });
}

export function useProjectMembersQuery(orgId: string | null, projectId: string) {
  return useQuery({
    queryKey: [
      ...queryKeys.projects.detail(projectId),
      "members",
      orgId ?? "none",
    ] as const,
    queryFn: () => projectsApi.getProjectMembers(projectId),
    select: (res) => res?.data ?? [],
    enabled: Boolean(orgId && projectId),
  });
}

export function useAddProjectMemberMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddProjectMemberPayload) =>
      projectsApi.addProjectMember(projectId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all,
      });
      void queryClient.invalidateQueries({
        queryKey: activityLogKeys.all,
      });
    },
  });
}

export function useUpdateProjectMemberMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      memberId,
      payload,
    }: {
      memberId: string;
      payload: UpdateProjectMemberPayload;
    }) => projectsApi.updateProjectMember(projectId, memberId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all,
      });
      void queryClient.invalidateQueries({
        queryKey: activityLogKeys.all,
      });
    },
  });
}

export function useRemoveProjectMemberMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberId: string) =>
      projectsApi.removeProjectMember(projectId, memberId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.projects.all,
      });
      void queryClient.invalidateQueries({
        queryKey: activityLogKeys.all,
      });
    },
  });
}
