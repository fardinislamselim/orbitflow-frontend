"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App } from "antd";
import { parseApiError } from "@/lib/api/client";
import { timeEntriesApi } from "../api/time-entries.api";
import type {
  BurnRateFilters,
  CapacityFilters,
  CreateTimeEntryPayload,
  StartTimerPayload,
  StopTimerPayload,
  TimeEntryListFilters,
  UpdateTimeEntryPayload,
} from "../types/time-entries.types";

// Own keys so the shared query-keys file does not need to change.
export const timeEntryKeys = {
  all: ["time-entries"] as const,
  current: () => [...timeEntryKeys.all, "current"] as const,
  lists: () => [...timeEntryKeys.all, "list"] as const,
  list: (filters?: TimeEntryListFilters) =>
    [...timeEntryKeys.lists(), filters ?? {}] as const,
  taskSummary: (taskId: string) =>
    [...timeEntryKeys.all, "task-summary", taskId] as const,
  burnRate: (workspaceId: string, filters?: BurnRateFilters) =>
    [...timeEntryKeys.all, "burn-rate", workspaceId, filters ?? {}] as const,
  capacity: (filters?: CapacityFilters) =>
    [...timeEntryKeys.all, "capacity", filters ?? {}] as const,
};

export function useCurrentTimer(enabled = true) {
  return useQuery({
    queryKey: timeEntryKeys.current(),
    queryFn: async () => (await timeEntriesApi.getCurrentTimer()).data,
    enabled,
  });
}

export function useTimeEntries(filters?: TimeEntryListFilters, enabled = true) {
  return useQuery({
    queryKey: timeEntryKeys.list(filters),
    queryFn: () => timeEntriesApi.listEntries(filters),
    enabled,
  });
}

export function useTaskTimeSummary(taskId: string | null | undefined) {
  return useQuery({
    queryKey: timeEntryKeys.taskSummary(taskId ?? ""),
    queryFn: async () => {
      if (!taskId) throw new Error("Task ID is required");
      return (await timeEntriesApi.getTaskSummary(taskId)).data;
    },
    enabled: Boolean(taskId),
  });
}

export function useWorkspaceBurnRate(
  workspaceId: string,
  filters?: BurnRateFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: timeEntryKeys.burnRate(workspaceId, filters),
    queryFn: async () =>
      (await timeEntriesApi.getBurnRate(workspaceId, filters)).data,
    enabled,
  });
}

export function useTeamCapacity(filters?: CapacityFilters) {
  return useQuery({
    queryKey: timeEntryKeys.capacity(filters),
    queryFn: async () => (await timeEntriesApi.getCapacity(filters)).data,
  });
}

// Every time change can move totals, lists, the current timer and the heatmap.
function useInvalidateTime() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: timeEntryKeys.all });
}

export function useStartTimer() {
  const invalidate = useInvalidateTime();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: (payload: StartTimerPayload) =>
      timeEntriesApi.startTimer(payload),
    onSuccess: (res) => {
      invalidate();
      message.success(res.message || "Timer started");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useStopTimer() {
  const invalidate = useInvalidateTime();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: (payload?: StopTimerPayload) =>
      timeEntriesApi.stopTimer(payload),
    onSuccess: (res) => {
      invalidate();
      message.success(res.message || "Timer stopped");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useCreateTimeEntry() {
  const invalidate = useInvalidateTime();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: (payload: CreateTimeEntryPayload) =>
      timeEntriesApi.createEntry(payload),
    onSuccess: (res) => {
      invalidate();
      message.success(res.message || "Time logged");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useUpdateTimeEntry() {
  const invalidate = useInvalidateTime();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: ({
      entryId,
      payload,
    }: {
      entryId: string;
      payload: UpdateTimeEntryPayload;
    }) => timeEntriesApi.updateEntry(entryId, payload),
    onSuccess: (res) => {
      invalidate();
      message.success(res.message || "Time entry updated");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useDeleteTimeEntry() {
  const invalidate = useInvalidateTime();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: (entryId: string) => timeEntriesApi.deleteEntry(entryId),
    onSuccess: (res) => {
      invalidate();
      message.success(res.message || "Time entry deleted");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}
