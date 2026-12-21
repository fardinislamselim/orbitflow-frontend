import { apiClient } from "@/lib/api/client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type {
  Deliverable,
  DeliverableListFilters,
  ProjectOption,
  ReviewDeliverablePayload,
} from "../types/deliverables.types";

export const deliverablesApi = {
  async listDeliverables(
    filters?: DeliverableListFilters,
  ): Promise<PaginatedResponse<Deliverable>> {
    const query: Record<string, string | number> = {};
    if (filters?.projectId) query.projectId = filters.projectId;
    if (filters?.status) query.status = filters.status;
    if (filters?.page) query.page = filters.page;
    if (filters?.limit) query.limit = filters.limit;

    return apiClient<PaginatedResponse<Deliverable>>("/deliverables", {
      query,
    });
  },

  async getDeliverableById(
    deliverableId: string,
  ): Promise<ApiResponse<Deliverable>> {
    return apiClient<ApiResponse<Deliverable>>(
      `/deliverables/${deliverableId}`,
    );
  },

  async submitDeliverable(
    payload: FormData | Record<string, unknown>,
  ): Promise<ApiResponse<Deliverable>> {
    return apiClient<ApiResponse<Deliverable>>("/deliverables", {
      method: "POST",
      body: payload,
    });
  },

  async uploadDeliverableVersion(
    deliverableId: string,
    payload: FormData | Record<string, unknown>,
  ): Promise<ApiResponse<Deliverable>> {
    return apiClient<ApiResponse<Deliverable>>(
      `/deliverables/${deliverableId}/versions`,
      {
        method: "POST",
        body: payload,
      },
    );
  },

  async reviewDeliverable(
    deliverableId: string,
    payload: ReviewDeliverablePayload,
  ): Promise<ApiResponse<Deliverable>> {
    return apiClient<ApiResponse<Deliverable>>(
      `/deliverables/${deliverableId}/review`,
      {
        method: "PATCH",
        body: payload,
      },
    );
  },

  async listProjects(params?: {
    searchTerm?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<ProjectOption>> {
    const query: Record<string, string | number> = {
      page: params?.page ?? 1,
      limit: params?.limit ?? 50,
    };
    if (params?.searchTerm?.trim()) {
      query.searchTerm = params.searchTerm.trim();
    }
    return apiClient<PaginatedResponse<ProjectOption>>("/projects", {
      query,
    });
  },
};
