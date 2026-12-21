"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App } from "antd";
import { useEffect } from "react";
import { parseApiError } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/query-keys";
import { getOrbitSocket } from "@/lib/socket";
import { tasksApi } from "../api/tasks.api";
import type {
  AddTaskDependencyPayload,
  CommentVisibility,
  CreateCommentPayload,
} from "../types/tasks.types";

export function useProjectSocketRoom(projectId: string | null | undefined) {
  useEffect(() => {
    if (!projectId) return undefined;

    const socket = getOrbitSocket();
    const joinRoom = () => {
      socket.emit("project:join", projectId);
    };

    if (socket.connected) {
      joinRoom();
    } else {
      socket.once("connect", joinRoom);
    }

    return () => {
      socket.off("connect", joinRoom);
      socket.emit("project:leave", projectId);
    };
  }, [projectId]);
}

export function useProjectMembersForMention(
  projectId: string | null | undefined,
) {
  return useQuery({
    queryKey: [...queryKeys.projects.detail(projectId ?? ""), "members"],
    queryFn: () => tasksApi.getProjectMembers(projectId ?? ""),
    select: (res) => res.data ?? [],
    enabled: Boolean(projectId),
  });
}

export function useTaskComments(taskId: string | null, page = 1, limit = 50) {
  return useQuery({
    queryKey: [...queryKeys.tasks.comments(taskId ?? ""), page, limit] as const,
    queryFn: () => tasksApi.getTaskComments(taskId ?? "", page, limit),
    enabled: Boolean(taskId),
  });
}

export function useCreateComment(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (payload: Omit<CreateCommentPayload, "taskId">) =>
      tasksApi.createComment({ ...payload, taskId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.comments(taskId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useUpdateComment(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: ({
      commentId,
      content,
    }: {
      commentId: string;
      content: string;
    }) => tasksApi.updateComment(commentId, content),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.comments(taskId),
      });
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useToggleCommentVisibility(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: ({
      commentId,
      visibility,
    }: {
      commentId: string;
      visibility: CommentVisibility;
    }) => tasksApi.toggleCommentVisibility(commentId, visibility),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.comments(taskId),
      });
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useDeleteComment(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (commentId: string) => tasksApi.deleteComment(commentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.comments(taskId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      message.success("Comment deleted");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useTaskAttachments(
  taskId: string | null,
  page = 1,
  limit = 50,
) {
  return useQuery({
    queryKey: [...queryKeys.tasks.attachments(taskId ?? ""), page, limit] as const,
    queryFn: () => tasksApi.getTaskAttachments(taskId ?? "", page, limit),
    enabled: Boolean(taskId),
  });
}

export function useUploadTaskAttachment(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (file: File) => tasksApi.uploadTaskAttachment(taskId, file),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.attachments(taskId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      message.success("Attachment uploaded");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useDeleteAttachment(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (attachmentId: string) =>
      tasksApi.deleteAttachment(attachmentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.attachments(taskId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      message.success("Attachment removed");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useAddTaskDependency(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (payload: AddTaskDependencyPayload) =>
      tasksApi.addTaskDependency(taskId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
      message.success("Task dependency added");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}

export function useRemoveTaskDependency(taskId: string) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (dependencyId: string) =>
      tasksApi.removeTaskDependency(dependencyId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
      message.success("Dependency removed");
    },
    onError: (error) => {
      message.error(parseApiError(error).message);
    },
  });
}
