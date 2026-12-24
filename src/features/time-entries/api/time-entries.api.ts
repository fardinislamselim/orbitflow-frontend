import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type {
  BurnRateFilters,
  CapacityFilters,
  CreateTimeEntryPayload,
  StartTimerPayload,
  StopTimerPayload,
  TaskTimeSummary,
  TeamCapacity,
  TimeEntry,
  TimeEntryListFilters,
  TimeEntryListResponse,
  UpdateTimeEntryPayload,
  WorkspaceBurnRate,
} from "../types/time-entries.types";

function cleanQuery(
  filters?: object,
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

export const timeEntriesApi = {
  getCurrentTimer(): Promise<ApiResponse<TimeEntry | null>> {
    return apiClient<ApiResponse<TimeEntry | null>>(
      "/time-entries/timer/current",
      {
        method: "GET",
      },
    );
  },

  startTimer(payload: StartTimerPayload): Promise<ApiResponse<TimeEntry>> {
    return apiClient<ApiResponse<TimeEntry>>("/time-entries/timer/start", {
      method: "POST",
      body: payload,
    });
  },

  stopTimer(payload: StopTimerPayload = {}): Promise<ApiResponse<TimeEntry>> {
    return apiClient<ApiResponse<TimeEntry>>("/time-entries/timer/stop", {
      method: "POST",
      body: payload,
    });
  },

  createEntry(
    payload: CreateTimeEntryPayload,
  ): Promise<ApiResponse<TimeEntry>> {
    return apiClient<ApiResponse<TimeEntry>>("/time-entries", {
      method: "POST",
      body: payload,
    });
  },

  listEntries(filters?: TimeEntryListFilters): Promise<TimeEntryListResponse> {
    return apiClient<TimeEntryListResponse>("/time-entries", {
      method: "GET",
      query: cleanQuery(filters),
    });
  },

  updateEntry(
    entryId: string,
    payload: UpdateTimeEntryPayload,
  ): Promise<ApiResponse<TimeEntry>> {
    return apiClient<ApiResponse<TimeEntry>>(`/time-entries/${entryId}`, {
      method: "PATCH",
      body: payload,
    });
  },

  deleteEntry(entryId: string): Promise<ApiResponse<{ id: string }>> {
    return apiClient<ApiResponse<{ id: string }>>(`/time-entries/${entryId}`, {
      method: "DELETE",
    });
  },

  getTaskSummary(taskId: string): Promise<ApiResponse<TaskTimeSummary>> {
    return apiClient<ApiResponse<TaskTimeSummary>>(
      `/time-entries/tasks/${taskId}/summary`,
      { method: "GET" },
    );
  },

  getBurnRate(
    workspaceId: string,
    filters?: BurnRateFilters,
  ): Promise<ApiResponse<WorkspaceBurnRate>> {
    return apiClient<ApiResponse<WorkspaceBurnRate>>(
      `/time-entries/workspaces/${workspaceId}/burn-rate`,
      { method: "GET", query: cleanQuery(filters) },
    );
  },

  getCapacity(filters?: CapacityFilters): Promise<ApiResponse<TeamCapacity>> {
    return apiClient<ApiResponse<TeamCapacity>>("/time-entries/capacity", {
      method: "GET",
      query: cleanQuery(filters),
    });
  },
};
