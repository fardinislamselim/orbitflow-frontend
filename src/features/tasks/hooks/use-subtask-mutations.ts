"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { App } from "antd";
import { parseApiError } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/query-keys";
import { tasksApi } from "../api/tasks.api";
import type {
  CreateSubTaskPayload,
  SubTask,
  Task,
  UpdateSubTaskPayload,
} from "../types/tasks.types";
import { taskSubtasksQueryKey } from "./use-tasks";

export function useCreateSubTask(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (payload: CreateSubTaskPayload) =>
      tasksApi.createSubTask(taskId, payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      queryClient.invalidateQueries({
        queryKey: taskSubtasksQueryKey(taskId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
      message.success(res.message || "Sub-task added");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useUpdateSubTask(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: ({
      subtaskId,
      payload,
    }: {
      subtaskId: string;
      payload: UpdateSubTaskPayload;
    }) => tasksApi.updateSubTask(taskId, subtaskId, payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      queryClient.invalidateQueries({
        queryKey: taskSubtasksQueryKey(taskId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
      message.success(res.message || "Sub-task updated");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useToggleSubTask(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (subtaskId: string) => tasksApi.toggleSubTask(taskId, subtaskId),
    onMutate: async (subtaskId) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });

      const previousDetail = queryClient.getQueryData<Task>(
        queryKeys.tasks.detail(taskId),
      );

      if (previousDetail?.subtasks) {
        queryClient.setQueryData<Task>(queryKeys.tasks.detail(taskId), {
          ...previousDetail,
          subtasks: previousDetail.subtasks.map((st: SubTask) =>
            st.id === subtaskId ? { ...st, isCompleted: !st.isCompleted } : st,
          ),
        });
      }

      return { previousDetail };
    },
    onError: (error, _subtaskId, context) => {
      if (context?.previousDetail) {
        queryClient.setQueryData(
          queryKeys.tasks.detail(taskId),
          context.previousDetail,
        );
      }
      message.error(parseApiError(error).message);
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      queryClient.invalidateQueries({
        queryKey: taskSubtasksQueryKey(taskId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
    },
  });
}

export function useDeleteSubTask(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (subtaskId: string) => tasksApi.deleteSubTask(taskId, subtaskId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      queryClient.invalidateQueries({
        queryKey: taskSubtasksQueryKey(taskId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
      message.success(res.message || "Sub-task deleted");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}
