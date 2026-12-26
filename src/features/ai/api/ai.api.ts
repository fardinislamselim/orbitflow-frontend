import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type {
  CommitDraftTasksPayload,
  CommitDraftTasksResponse,
  DecomposeBriefPayload,
  DecomposeBriefResponse,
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
};
