import { apiClient } from "@/lib/api/client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type {
  AddTaskDependencyPayload,
  AssignTaskPayload,
  CommentVisibility,
  CreateCommentPayload,
  CreateSubTaskPayload,
  CreateTaskPayload,
  DeleteTaskResult,
  MoveTaskPayload,
  ProjectMemberOption,
  SubTask,
  Task,
  TaskAttachment,
  TaskComment,
  TaskDependencyItem,
  TaskListFilters,
  TaskListResponse,
  UpdateSubTaskPayload,
  UpdateTaskPayload,
} from "../types/tasks.types";

const ALLOWED_SORT_BY = new Set([
  "createdAt",
  "dueDate",
  "position",
  "priority",
]);

function cleanQueryParams(
  filters?: TaskListFilters,
): Record<string, string | number> | undefined {
  if (!filters) return undefined;

  const query: Record<string, string | number> = {};
  if (filters.page !== undefined) query.page = filters.page;
  if (filters.limit !== undefined) query.limit = filters.limit;
  if (filters.sortBy && ALLOWED_SORT_BY.has(filters.sortBy)) {
    query.sortBy = filters.sortBy;
  }
  if (filters.sortOrder) query.sortOrder = filters.sortOrder;
  if (filters.projectId) query.projectId = filters.projectId;
  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;
  if (filters.assigneeId) query.assigneeId = filters.assigneeId;
  if (filters.dueDate) query.dueDate = filters.dueDate;
  if (filters.search?.trim()) query.searchTerm = filters.search.trim();

  return Object.keys(query).length > 0 ? query : undefined;
}

export const tasksApi = {
  getTasks(filters?: TaskListFilters): Promise<TaskListResponse> {
    return apiClient<TaskListResponse>("/tasks", {
      method: "GET",
      query: cleanQueryParams(filters),
    });
  },

  getProjectTasks(
    projectId: string,
    filters?: Omit<TaskListFilters, "projectId">,
  ): Promise<TaskListResponse> {
    return apiClient<TaskListResponse>("/tasks", {
      method: "GET",
      query: cleanQueryParams({ ...filters, projectId }),
    });
  },

  getTaskById(taskId: string): Promise<ApiResponse<Task>> {
    return apiClient<ApiResponse<Task>>(`/tasks/${taskId}`, {
      method: "GET",
    });
  },

  createTask(payload: CreateTaskPayload): Promise<ApiResponse<Task>> {
    const body: Record<string, unknown> = {
      projectId: payload.projectId,
      title: payload.title,
      status: payload.status ?? "BACKLOG",
      priority: payload.priority ?? "MEDIUM",
    };
    if (payload.description) body.description = payload.description;
    if (payload.assigneeId) body.assigneeId = payload.assigneeId;
    if (payload.startDate) body.startDate = payload.startDate;
    if (payload.dueDate) body.dueDate = payload.dueDate;
    if (payload.position !== undefined) body.position = payload.position;

    return apiClient<ApiResponse<Task>>("/tasks", {
      method: "POST",
      body,
    });
  },

  updateTask(
    taskId: string,
    payload: UpdateTaskPayload,
  ): Promise<ApiResponse<Task>> {
    const body: Record<string, unknown> = {};
    if (payload.title !== undefined) body.title = payload.title;
    if (payload.description !== undefined) body.description = payload.description;
    if (payload.status !== undefined) body.status = payload.status;
    if (payload.priority !== undefined) body.priority = payload.priority;
    if (payload.assigneeId !== undefined) body.assigneeId = payload.assigneeId;
    if (payload.startDate !== undefined) body.startDate = payload.startDate;
    if (payload.dueDate !== undefined) body.dueDate = payload.dueDate;
    if (payload.version !== undefined) body.version = payload.version;

    return apiClient<ApiResponse<Task>>(`/tasks/${taskId}`, {
      method: "PATCH",
      body,
    });
  },

  moveTask(
    taskId: string,
    payload: MoveTaskPayload,
  ): Promise<ApiResponse<Task>> {
    return apiClient<ApiResponse<Task>>(`/tasks/${taskId}/move`, {
      method: "PATCH",
      body: {
        status: payload.status,
        position: payload.position,
        ...(payload.version !== undefined && { version: payload.version }),
      },
    });
  },

  assignTask(
    taskId: string,
    payload: AssignTaskPayload,
  ): Promise<ApiResponse<Task>> {
    return apiClient<ApiResponse<Task>>(`/tasks/${taskId}`, {
      method: "PATCH",
      body: { assigneeId: payload.assigneeId },
    });
  },

  deleteTask(taskId: string): Promise<ApiResponse<DeleteTaskResult>> {
    return apiClient<ApiResponse<DeleteTaskResult>>(`/tasks/${taskId}`, {
      method: "DELETE",
    });
  },

  async getSubTasks(taskId: string): Promise<ApiResponse<SubTask[]>> {
    const res = await apiClient<ApiResponse<Task>>(`/tasks/${taskId}`, {
      method: "GET",
    });
    return {
      success: res.success,
      message: res.message,
      data: res.data?.subtasks ?? [],
    };
  },

  createSubTask(
    taskId: string,
    payload: CreateSubTaskPayload,
  ): Promise<ApiResponse<SubTask>> {
    const body: Record<string, unknown> = { title: payload.title };
    if (payload.description) body.description = payload.description;
    if (payload.assigneeId) body.assigneeId = payload.assigneeId;
    if (payload.position !== undefined) body.position = payload.position;

    return apiClient<ApiResponse<SubTask>>(`/tasks/${taskId}/subtasks`, {
      method: "POST",
      body,
    });
  },

  updateSubTask(
    taskId: string,
    subtaskId: string,
    payload: UpdateSubTaskPayload,
  ): Promise<ApiResponse<SubTask>> {
    return apiClient<ApiResponse<SubTask>>(
      `/tasks/${taskId}/subtasks/${subtaskId}`,
      {
        method: "PATCH",
        body: payload,
      },
    );
  },

  toggleSubTask(
    taskId: string,
    subtaskId: string,
  ): Promise<ApiResponse<SubTask>> {
    return apiClient<ApiResponse<SubTask>>(
      `/tasks/${taskId}/subtasks/${subtaskId}/toggle`,
      {
        method: "PATCH",
      },
    );
  },

  deleteSubTask(
    taskId: string,
    subtaskId: string,
  ): Promise<ApiResponse<SubTask>> {
    return apiClient<ApiResponse<SubTask>>(
      `/tasks/${taskId}/subtasks/${subtaskId}`,
      {
        method: "DELETE",
      },
    );
  },

  getTaskComments(
    taskId: string,
    page = 1,
    limit = 50,
  ): Promise<PaginatedResponse<TaskComment>> {
    return apiClient<PaginatedResponse<TaskComment>>("/comments", {
      method: "GET",
      query: { taskId, page, limit },
    });
  },

  createComment(
    payload: CreateCommentPayload,
  ): Promise<ApiResponse<TaskComment>> {
    return apiClient<ApiResponse<TaskComment>>("/comments", {
      method: "POST",
      body: payload,
    });
  },

  updateComment(
    commentId: string,
    content: string,
  ): Promise<ApiResponse<TaskComment>> {
    return apiClient<ApiResponse<TaskComment>>(`/comments/${commentId}`, {
      method: "PATCH",
      body: { content },
    });
  },

  toggleCommentVisibility(
    commentId: string,
    visibility: CommentVisibility,
  ): Promise<ApiResponse<TaskComment>> {
    return apiClient<ApiResponse<TaskComment>>(
      `/comments/${commentId}/visibility`,
      {
        method: "PATCH",
        body: { visibility },
      },
    );
  },

  deleteComment(commentId: string): Promise<ApiResponse<{ id: string }>> {
    return apiClient<ApiResponse<{ id: string }>>(`/comments/${commentId}`, {
      method: "DELETE",
    });
  },

  getTaskAttachments(
    taskId: string,
    page = 1,
    limit = 50,
  ): Promise<PaginatedResponse<TaskAttachment>> {
    return apiClient<PaginatedResponse<TaskAttachment>>("/attachments", {
      method: "GET",
      query: { taskId, page, limit },
    });
  },

  uploadTaskAttachment(
    taskId: string,
    file: File,
  ): Promise<ApiResponse<TaskAttachment>> {
    const formData = new FormData();
    formData.append("taskId", taskId);
    formData.append("file", file);
    return apiClient<ApiResponse<TaskAttachment>>("/attachments", {
      method: "POST",
      body: formData,
    });
  },

  deleteAttachment(attachmentId: string): Promise<ApiResponse<{ id: string }>> {
    return apiClient<ApiResponse<{ id: string }>>(
      `/attachments/${attachmentId}`,
      {
        method: "DELETE",
      },
    );
  },

  addTaskDependency(
    taskId: string,
    payload: AddTaskDependencyPayload,
  ): Promise<ApiResponse<TaskDependencyItem>> {
    return apiClient<ApiResponse<TaskDependencyItem>>(
      `/tasks/${taskId}/dependencies`,
      {
        method: "POST",
        body: payload,
      },
    );
  },

  removeTaskDependency(
    dependencyId: string,
  ): Promise<ApiResponse<{ id: string }>> {
    return apiClient<ApiResponse<{ id: string }>>(
      `/dependencies/${dependencyId}`,
      {
        method: "DELETE",
      },
    );
  },

  getProjectMembers(
    projectId: string,
  ): Promise<ApiResponse<ProjectMemberOption[]>> {
    return apiClient<ApiResponse<ProjectMemberOption[]>>(
      `/projects/${projectId}/members`,
      {
        method: "GET",
      },
    );
  },
};
