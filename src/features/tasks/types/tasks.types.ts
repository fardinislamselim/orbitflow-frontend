export const TASK_STATUSES = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "INTERNAL_REVIEW",
  "CLIENT_REVIEW",
  "DONE",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const DEPENDENCY_TYPES = [
  "FINISH_TO_START",
  "START_TO_START",
  "FINISH_TO_FINISH",
  "START_TO_FINISH",
] as const;

export type DependencyType = (typeof DEPENDENCY_TYPES)[number];

export interface TaskUserSummary {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface TaskLabelItem {
  id: string;
  name: string;
  color: string | null;
}

export interface TaskLabelRelation {
  taskId: string;
  labelId: string;
  organizationId: string;
  label: TaskLabelItem;
}

export interface TaskProjectSummary {
  id: string;
  name: string;
  workspaceId: string;
  status: string;
}

export interface TaskDependencyRef {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
}

export interface TaskDependencyItem {
  id: string;
  taskId: string;
  dependsOnTaskId: string;
  dependencyType: DependencyType;
  dependsOnTask?: TaskDependencyRef;
  task?: TaskDependencyRef;
}

export interface SubTask {
  id: string;
  taskId: string;
  title: string;
  description: string | null;
  isCompleted: boolean;
  assigneeId: string | null;
  position: number;
  version?: number;
  createdAt: string;
  updatedAt: string;
  assignee?: TaskUserSummary | null;
}

export interface TaskCounts {
  subtasks: number;
  comments: number;
  attachments: number;
}

export interface Task {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  createdBy: string;
  startDate: string | null;
  dueDate: string | null;
  completedAt: string | null;
  position: number;
  version?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  assignee?: TaskUserSummary | null;
  creator?: TaskUserSummary | null;
  project?: TaskProjectSummary | null;
  subtasks?: SubTask[];
  taskLabels?: TaskLabelRelation[];
  dependencies?: TaskDependencyItem[];
  dependents?: TaskDependencyItem[];
  _count?: TaskCounts;
}

export interface TaskPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface TaskListResponse {
  success: boolean;
  message: string;
  data: Task[];
  meta: TaskPaginationMeta;
}

export interface TaskListFilters {
  organizationId?: string;
  projectId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  dueDate?: string;
  dueBefore?: string;
  dueAfter?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?:
    | "position"
    | "createdAt"
    | "updatedAt"
    | "dueDate"
    | "priority"
    | "title";
  sortOrder?: "asc" | "desc";
}

export interface CreateTaskPayload {
  projectId: string;
  organizationId?: string;
  createdBy?: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  position?: number;
  labelIds?: string[];
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  position?: number;
  labelIds?: string[];
  version?: number;
  expectedUpdatedAt?: string;
}

export interface MoveTaskPayload {
  status: TaskStatus;
  position: number;
  version?: number;
  expectedUpdatedAt?: string;
}

export type CommentVisibility = "INTERNAL" | "CLIENT_VISIBLE";

export interface TaskComment {
  id: string;
  organizationId: string;
  taskId: string | null;
  projectId: string | null;
  userId: string;
  parentId: string | null;
  content: string;
  visibility: CommentVisibility;
  editedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: TaskUserSummary;
}

export interface CreateCommentPayload {
  taskId: string;
  parentId?: string;
  content: string;
  visibility?: CommentVisibility;
}

export interface TaskAttachment {
  id: string;
  organizationId: string;
  taskId: string | null;
  commentId: string | null;
  uploadedBy: string;
  fileName: string;
  fileUrl: string;
  publicId: string | null;
  mimeType: string;
  size: number | null;
  createdAt: string;
  uploader: TaskUserSummary;
}

export interface AddTaskDependencyPayload {
  dependsOnTaskId: string;
  dependencyType?: DependencyType;
}

export interface ProjectMemberOption {
  id: string;
  userId: string;
  role: string;
  user: TaskUserSummary;
}

export interface AssignTaskPayload {
  assigneeId: string | null;
}

export interface DeleteTaskResult {
  id: string;
  title: string;
  deletedAt: string;
}

export interface CreateSubTaskPayload {
  title: string;
  description?: string | null;
  assigneeId?: string | null;
  position?: number;
}

export interface UpdateSubTaskPayload {
  title?: string;
  description?: string | null;
  isCompleted?: boolean;
  assigneeId?: string | null;
  position?: number;
}

export interface TaskStatusColumnConfig {
  status: TaskStatus;
  label: string;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
}

export const TASK_STATUS_COLUMNS: readonly TaskStatusColumnConfig[] = [
  {
    status: "BACKLOG",
    label: "Backlog",
    dotColor: "var(--of-on-surface-muted)",
    badgeBg: "var(--of-border-subtle)",
    badgeText: "var(--of-on-surface-secondary)",
  },
  {
    status: "TODO",
    label: "To Do",
    dotColor: "var(--of-on-surface-secondary)",
    badgeBg: "var(--of-border-subtle)",
    badgeText: "var(--of-on-surface)",
  },
  {
    status: "IN_PROGRESS",
    label: "In Progress",
    dotColor: "var(--of-primary)",
    badgeBg: "var(--of-internal-bg)",
    badgeText: "var(--of-internal-fg)",
  },
  {
    status: "INTERNAL_REVIEW",
    label: "Internal Review",
    dotColor: "var(--of-client-alt-fg)",
    badgeBg: "var(--of-client-alt-bg)",
    badgeText: "var(--of-client-alt-fg)",
  },
  {
    status: "CLIENT_REVIEW",
    label: "Client Review",
    dotColor: "var(--of-warning-fg)",
    badgeBg: "var(--of-warning-bg)",
    badgeText: "var(--of-warning-fg)",
  },
  {
    status: "DONE",
    label: "Done",
    dotColor: "var(--of-client-fg)",
    badgeBg: "var(--of-client-bg)",
    badgeText: "var(--of-client-fg)",
  },
] as const;

export const TASK_PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; bg: string; text: string }
> = {
  LOW: {
    label: "LOW",
    bg: "var(--of-border-subtle)",
    text: "var(--of-on-surface-secondary)",
  },
  MEDIUM: {
    label: "MEDIUM",
    bg: "var(--of-internal-bg)",
    text: "var(--of-internal-fg)",
  },
  HIGH: {
    label: "HIGH",
    bg: "var(--of-warning-bg)",
    text: "var(--of-warning-fg)",
  },
  URGENT: {
    label: "URGENT",
    bg: "var(--of-error-bg)",
    text: "var(--of-error-fg)",
  },
};
