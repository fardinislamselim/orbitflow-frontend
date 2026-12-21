import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";

export interface AdminOverview {
  totalOrganizations: number;
  totalUsers: number;
  totalWorkspaces: number;
  proSubscriptions: number;
}

export interface AdminOrganization {
  id: string;
  name: string;
  slug: string;
  isArchived: boolean;
  createdAt: string;
  _count: {
    members: number;
    workspaces: number;
  };
  subscription?: {
    plan: "FREE" | "PRO";
    status: string;
  } | null;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "USER";
  emailVerified: boolean;
  createdAt: string;
}

export const adminApi = {
  getOverview(): Promise<ApiResponse<AdminOverview>> {
    return apiClient<ApiResponse<AdminOverview>>("/admin/overview");
  },

  listOrganizations(search?: string): Promise<ApiResponse<AdminOrganization[]>> {
    return apiClient<ApiResponse<AdminOrganization[]>>("/admin/organizations", {
      query: search?.trim() ? { search: search.trim() } : undefined,
    });
  },

  archiveOrganization(
    orgId: string,
    isArchived: boolean,
  ): Promise<ApiResponse<{ id: string; name: string; isArchived: boolean }>> {
    return apiClient(`/admin/organizations/${orgId}/archive`, {
      method: "PATCH",
      body: { isArchived },
    });
  },

  listUsers(search?: string): Promise<ApiResponse<AdminUser[]>> {
    return apiClient<ApiResponse<AdminUser[]>>("/admin/users", {
      query: search?.trim() ? { search: search.trim() } : undefined,
    });
  },
};
