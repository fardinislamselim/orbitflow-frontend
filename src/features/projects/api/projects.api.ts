import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type {
  AddProjectMemberPayload,
  CreateProjectPayload,
  ProjectDetail,
  ProjectListFilters,
  ProjectListItem,
  ProjectListResponse,
  ProjectMemberItem,
  ProjectWorkspaceOption,
  UpdateProjectMemberPayload,
  UpdateProjectPayload,
} from "../types/projects.types";

function cleanQueryParams(
  filters?: ProjectListFilters,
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

export const projectsApi = {
  getProjects(filters?: ProjectListFilters): Promise<ProjectListResponse> {
    return apiClient<ProjectListResponse>("/projects", {
      method: "GET",
      query: cleanQueryParams(filters),
    });
  },

  getProjectById(projectId: string): Promise<ApiResponse<ProjectDetail>> {
    return apiClient<ApiResponse<ProjectDetail>>(`/projects/${projectId}`, {
      method: "GET",
    });
  },

  createProject(
    payload: CreateProjectPayload,
  ): Promise<ApiResponse<ProjectListItem>> {
    return apiClient<ApiResponse<ProjectListItem>>("/projects", {
      method: "POST",
      body: payload,
    });
  },

  updateProject(
    projectId: string,
    payload: UpdateProjectPayload,
  ): Promise<ApiResponse<ProjectListItem>> {
    return apiClient<ApiResponse<ProjectListItem>>(`/projects/${projectId}`, {
      method: "PATCH",
      body: payload,
    });
  },

  archiveProject(
    projectId: string,
  ): Promise<ApiResponse<{ id: string; archivedAt: string }>> {
    return apiClient<ApiResponse<{ id: string; archivedAt: string }>>(
      `/projects/${projectId}`,
      {
        method: "DELETE",
      },
    );
  },

  getWorkspaces(): Promise<ApiResponse<ProjectWorkspaceOption[]>> {
    return apiClient<ApiResponse<ProjectWorkspaceOption[]>>("/workspaces", {
      method: "GET",
    });
  },

  getProjectMembers(
    projectId: string,
  ): Promise<ApiResponse<ProjectMemberItem[]>> {
    return apiClient<ApiResponse<ProjectMemberItem[]>>(
      `/projects/${projectId}/members`,
      {
        method: "GET",
      },
    );
  },

  addProjectMember(
    projectId: string,
    payload: AddProjectMemberPayload,
  ): Promise<ApiResponse<ProjectMemberItem>> {
    return apiClient<ApiResponse<ProjectMemberItem>>(
      `/projects/${projectId}/members`,
      {
        method: "POST",
        body: payload,
      },
    );
  },

  updateProjectMember(
    projectId: string,
    memberId: string,
    payload: UpdateProjectMemberPayload,
  ): Promise<ApiResponse<ProjectMemberItem>> {
    return apiClient<ApiResponse<ProjectMemberItem>>(
      `/projects/${projectId}/members/${memberId}`,
      {
        method: "PATCH",
        body: payload,
      },
    );
  },

  removeProjectMember(
    projectId: string,
    memberId: string,
  ): Promise<ApiResponse<{ id: string }>> {
    return apiClient<ApiResponse<{ id: string }>>(
      `/projects/${projectId}/members/${memberId}`,
      {
        method: "DELETE",
      },
    );
  },
};
