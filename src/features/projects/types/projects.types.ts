export const PROJECT_STATUSES = [
  "PLANNING",
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
  "CANCELED",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export type ProjectRole =
  "PROJECT_MANAGER" | "MEMBER" | "CLIENT_APPROVER" | "CLIENT_VIEWER";

export type WorkspaceType = "INTERNAL" | "CLIENT";

export type TaskStatus =
  | "BACKLOG"
  | "TODO"
  | "IN_PROGRESS"
  | "INTERNAL_REVIEW"
  | "CLIENT_REVIEW"
  | "DONE";

export interface ProjectWorkspaceSummary {
  id: string;
  name: string;
  type: WorkspaceType;
}

export interface ProjectWorkspaceOption {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  type: WorkspaceType;
  description: string | null;
  isArchived: boolean;
  _count?: {
    members: number;
    projects: number;
  };
}

export interface ProjectListItem {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  workspace: ProjectWorkspaceSummary;
  _count: {
    members: number;
    tasks: number;
  };
}

export interface ProjectMemberUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface ProjectMemberItem {
  id: string;
  role: ProjectRole;
  joinedAt: string;
  user: ProjectMemberUser;
}

export interface ProjectColumnSummary {
  id: string;
  name: string;
  status: TaskStatus;
  color: string | null;
  position: number;
  taskCount: number;
}

export interface ProjectSummaryStats {
  totalColumns: number;
  totalTasks: number;
  tasksByStatus: Record<TaskStatus, number>;
  overdueTasks: number;
  progressPercent: number;
}

export interface ProjectDetail extends ProjectListItem {
  creator: {
    id: string;
    name: string;
  };
  members: ProjectMemberItem[];
  columns: ProjectColumnSummary[];
  summary: ProjectSummaryStats;
}

export interface ProjectListMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ProjectListResponse {
  success: boolean;
  message: string;
  meta: ProjectListMeta;
  data: ProjectListItem[];
}

export interface ProjectListFilters {
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "name" | "startDate" | "dueDate";
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
  workspaceId?: string;
  status?: ProjectStatus;
  includeArchived?: "true" | "false";
}

export interface CreateProjectPayload {
  workspaceId: string;
  name: string;
  description?: string;
  status?: ProjectStatus;
  startDate?: string;
  dueDate?: string;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string | null;
  status?: ProjectStatus;
  startDate?: string | null;
  dueDate?: string | null;
  isArchived?: boolean;
}

export interface AddProjectMemberPayload {
  userId: string;
  role: ProjectRole;
}

export interface UpdateProjectMemberPayload {
  role: ProjectRole;
}
