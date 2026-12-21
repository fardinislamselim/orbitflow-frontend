export type ActivityVisibility = "INTERNAL" | "CLIENT_VISIBLE";

export interface ActivityLogActor {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface ActivityLogProjectSummary {
  id: string;
  name: string;
}

export interface ActivityLogItem {
  id: string;
  organizationId: string;
  projectId: string | null;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  description: string | null;
  metadata: Record<string, unknown>;
  visibility: ActivityVisibility;
  createdAt: string;
  user: ActivityLogActor | null;
  project: ActivityLogProjectSummary | null;
}

export interface ActivityLogListMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ActivityLogListResponse {
  success: boolean;
  message: string;
  meta: ActivityLogListMeta;
  data: ActivityLogItem[];
}

export interface ActivityLogFilters {
  page?: number;
  limit?: number;
  projectId?: string;
  entityType?: string;
  action?: string;
  userId?: string;
  visibility?: ActivityVisibility;
  searchTerm?: string;
  startDate?: string;
  endDate?: string;
}
