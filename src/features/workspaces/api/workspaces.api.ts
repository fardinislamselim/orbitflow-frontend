import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type {
  CreateWorkspacePayload,
  ListWorkspacesFilters,
  UpdateWorkspacePayload,
  WorkspaceDetail,
  WorkspaceMember,
  WorkspaceSummary,
} from "../types/workspaces.types";

export const workspacesApi = {
  async listWorkspaces(
    filters?: ListWorkspacesFilters,
  ): Promise<ApiResponse<WorkspaceSummary[]>> {
    const query: Record<string, string> = {};
    if (filters?.type) query.type = filters.type;
    if (filters?.search?.trim()) query.search = filters.search.trim();
    if (typeof filters?.isArchived === "boolean") {
      query.isArchived = String(filters.isArchived);
    }

    return apiClient<ApiResponse<WorkspaceSummary[]>>("/workspaces", {
      query,
    });
  },

  async getWorkspaceById(
    workspaceId: string,
  ): Promise<ApiResponse<WorkspaceDetail>> {
    return apiClient<ApiResponse<WorkspaceDetail>>(`/workspaces/${workspaceId}`);
  },

  async createWorkspace(
    payload: CreateWorkspacePayload,
  ): Promise<ApiResponse<WorkspaceSummary>> {
    return apiClient<ApiResponse<WorkspaceSummary>>("/workspaces", {
      method: "POST",
      body: payload,
    });
  },

  async updateWorkspace(
    workspaceId: string,
    payload: UpdateWorkspacePayload,
  ): Promise<ApiResponse<WorkspaceSummary>> {
    return apiClient<ApiResponse<WorkspaceSummary>>(
      `/workspaces/${workspaceId}`,
      {
        method: "PATCH",
        body: payload,
      },
    );
  },

  async assignWorkspaceMember(
    workspaceId: string,
    userId: string,
  ): Promise<ApiResponse<WorkspaceMember>> {
    return apiClient<ApiResponse<WorkspaceMember>>(
      `/workspaces/${workspaceId}/members`,
      {
        method: "POST",
        body: { userId },
      },
    );
  },

  async removeWorkspaceMember(
    workspaceId: string,
    userId: string,
  ): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>(
      `/workspaces/${workspaceId}/members/${userId}`,
      {
        method: "DELETE",
      },
    );
  },
};
