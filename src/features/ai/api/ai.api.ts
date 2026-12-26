import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type {
  AiUsageSummary,
  CommitDraftTasksPayload,
  CommitDraftTasksResponse,
  DecomposeBriefPayload,
  DecomposeBriefResponse,
  GenerateWeeklyReportDraftPayload,
  GenerateWeeklyReportDraftResponse,
  UpdateWeeklyReportPayload,
  WeeklyProgressReport,
} from "../types/ai.types";

export const aiApi = {
  decomposeBrief(
    payload: DecomposeBriefPayload,
  ): Promise<ApiResponse<DecomposeBriefResponse>> {
    return apiClient<ApiResponse<DecomposeBriefResponse>>(
      "/ai/brief-to-tasks/draft",
      {
        method: "POST",
        body: payload,
      },
    );
  },

  commitDraftTasks(
    payload: CommitDraftTasksPayload,
  ): Promise<ApiResponse<CommitDraftTasksResponse>> {
    return apiClient<ApiResponse<CommitDraftTasksResponse>>(
      "/ai/brief-to-tasks/commit",
      {
        method: "POST",
        body: payload,
      },
    );
  },

  getUsage(): Promise<ApiResponse<AiUsageSummary>> {
    return apiClient<ApiResponse<AiUsageSummary>>("/ai/usage");
  },

  listWeeklyReports(
    projectId: string,
  ): Promise<ApiResponse<WeeklyProgressReport[]>> {
    return apiClient<ApiResponse<WeeklyProgressReport[]>>(
      "/ai/weekly-reports",
      {
        query: { projectId },
      },
    );
  },

  generateWeeklyReportDraft(
    payload: GenerateWeeklyReportDraftPayload,
  ): Promise<ApiResponse<GenerateWeeklyReportDraftResponse>> {
    return apiClient<ApiResponse<GenerateWeeklyReportDraftResponse>>(
      "/ai/weekly-reports/draft",
      {
        method: "POST",
        body: payload,
      },
    );
  },

  updateWeeklyReport(
    reportId: string,
    payload: UpdateWeeklyReportPayload,
  ): Promise<ApiResponse<WeeklyProgressReport>> {
    return apiClient<ApiResponse<WeeklyProgressReport>>(
      `/ai/weekly-reports/${reportId}`,
      {
        method: "PATCH",
        body: payload,
      },
    );
  },

  approveAndSendWeeklyReport(
    reportId: string,
  ): Promise<ApiResponse<WeeklyProgressReport>> {
    return apiClient<ApiResponse<WeeklyProgressReport>>(
      `/ai/weekly-reports/${reportId}/approve-and-send`,
      {
        method: "POST",
      },
    );
  },
};
